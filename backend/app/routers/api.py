import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from ..agents import pipeline
from ..core.config import settings
from ..services import command, evaluation, graph, ingestion, memory, rag, retrieval, roles, simulator, skills
from ..services.llm import llm

router = APIRouter(prefix="/api")


class AskIn(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    mode: str = "hybrid_rerank"
    k: int = Field(5, ge=1, le=10)


class SimIn(BaseModel):
    target: str = "ai_ml_engineer"
    days: int = Field(30, ge=3, le=180)
    hours_per_day: float = Field(3.0, ge=0.5, le=12)
    custom: dict[str, float] | None = None


class CommandIn(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    target: str = "ai_ml_engineer"


class TaskIn(BaseModel):
    title: str
    skill: str
    hours: float = Field(2.0, gt=0, le=100)


@router.get("/health")
def health():
    return {"status": "ok", "llm_provider": llm.provider, "llm_live": llm.is_live, "embed_provider": settings.embed_provider}


@router.get("/documents")
def documents():
    return ingestion.list_documents()


@router.post("/documents")
async def upload(file: UploadFile = File(...), kind: str | None = Form(None)):
    data = await file.read()
    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(413, "File too large (15 MB max)")
    try:
        return ingestion.ingest(file.filename or "upload.txt", data, kind)
    except ValueError as e:
        raise HTTPException(422, str(e))


@router.delete("/documents/{doc_id}")
def delete_document(doc_id: str):
    ingestion.delete(doc_id)
    return {"ok": True}


@router.get("/search")
def search(q: str, mode: str = "hybrid_rerank", k: int = 5):
    if mode not in retrieval.MODES:
        raise HTTPException(400, f"mode must be one of {retrieval.MODES}")
    return retrieval.search(q, k=k, mode=mode)


@router.post("/ask")
def ask(body: AskIn):
    if body.mode not in retrieval.MODES:
        raise HTTPException(400, "invalid mode")
    return rag.answer(body.question, body.k, body.mode)


@router.get("/roles")
def get_roles():
    return roles.list_roles()


@router.post("/simulate")
def simulate(body: SimIn):
    return simulator.simulate(body.target, body.days, body.hours_per_day, custom=body.custom)


@router.get("/graph")
def get_graph(target: str = "ai_ml_engineer"):
    return graph.build(target)


@router.get("/skills")
def get_skills():
    lv = skills.levels()
    return [{"skill": s, "category": skills.TAXONOMY[s]["cat"], **lv[s]} for s in skills.TAXONOMY]


@router.get("/tasks")
def tasks():
    return memory.list_tasks()


@router.post("/tasks")
def add_task(body: TaskIn):
    try:
        return memory.add_task(body.title, body.skill, body.hours)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/tasks/{task_id}/complete")
def complete(task_id: str):
    try:
        return memory.complete_task(task_id)
    except KeyError:
        raise HTTPException(404, "task not found")


@router.delete("/tasks/{task_id}")
def remove_task(task_id: str):
    try:
        memory.delete_task(task_id)
        return {"ok": True}
    except KeyError:
        raise HTTPException(404, "task not found")


@router.get("/timeline")
def timeline():
    return memory.timeline()


@router.post("/command")
def run_command(body: CommandIn):
    return command.handle(body.text, body.target)


@router.get("/suggestions")
def suggestions(target: str = "ai_ml_engineer"):
    name, _ = roles.requirements(target)
    g = graph.build(target)
    items = []
    if g["gaps"]:
        top_gap = g["gaps"][0]
        items.append({"label": f"Plan 30 days for {top_gap}", "prompt": f"Plan for the next 30 days focusing on {top_gap}", "kind": "simulate", "source": f"Derived from top gap ({top_gap}) in {name}"})
        items.append({"label": f"Why is {top_gap} a gap?", "prompt": f"What are my biggest gaps for {name}?", "kind": "graph", "source": f"Derived from {len(g['gaps'])} gap(s) in graph.build()"})
    open_tasks = [t for t in memory.list_tasks() if not t["done"]]
    if open_tasks:
        t0 = open_tasks[0]
        items.append({"label": f"Mark “{t0['title']}” done", "prompt": f"I completed {t0['title']}", "kind": "progress", "source": "Derived from open task queue"})
    items.append({"label": "Compare 7-day study options", "prompt": "Compare plans for the next 7 days", "kind": "simulate", "source": "Deterministic 7-day horizon simulation"})
    docs = ingestion.list_documents()
    if docs:
        items.append({"label": "Which database was used?", "prompt": "Which database did the project use?", "kind": "ask", "source": f"Queries {len(docs)} indexed document(s)"})
    return {"target": target, "target_name": name, "suggestions": items[:5]}


@router.get("/dashboard")
def dashboard(target: str = "ai_ml_engineer"):
    name, req = roles.requirements(target)
    lv = skills.levels()
    ev = skills.evidence()
    now = simulator.coverage({s: lv[s]["level"] for s in lv}, req)
    sim = simulator.simulate(target, 7, 3.0)
    best = next(p for p in sim["plans"] if p["id"] == "gap_optimised")
    top = list(best["hours"].items())[:3]
    g = graph.build(target)
    docs = ingestion.list_documents()
    open_tasks = [t for t in memory.list_tasks() if not t["done"]]
    skill_rows = []
    for s, w in sorted(req.items(), key=lambda kv: (-(kv[1] >= 0.5 and lv[kv[0]]["level"] < 0.5), -kv[1], kv[0])):
        info = lv[s]
        items = ev.get(s, [])
        skill_rows.append({
            "skill": s,
            "category": skills.TAXONOMY[s]["cat"],
            "weight": round(w, 2),
            "level": info["level"],
            "evidence_level": info["evidence_level"],
            "bonus": info["bonus"],
            "evidence_count": info["evidence_count"],
            "gap": bool(w >= 0.5 and info["level"] < 0.5),
            "source": info["source"],
            "formula": info["formula"],
            "recommended_hours": best["hours"].get(s, 0.0),
            "top_evidence": items[0] if items else None,
        })
    return {
        "target": target,
        "target_name": name,
        "coverage": round(now, 3),
        "coverage_after_7d": best["coverage_after"],
        "coverage_p10_7d": best["coverage_p10"],
        "coverage_p90_7d": best["coverage_p90"],
        "window_hours": sim["total_productive_hours"],
        "efficiency": settings.sim_efficiency,
        "documents": len(docs),
        "documents_summary": [{"id": d["id"], "name": d["name"], "kind": d["kind"], "n_chunks": d["n_chunks"]} for d in docs],
        "evidence_links": sum(1 for e in g["edges"] if e["type"] == "evidences"),
        "gaps": g["gaps"][:6],
        "all_gap_count": len(g["gaps"]),
        "open_tasks": len(open_tasks),
        "next_action": {
            "summary": "This week, spend your hours on: " + ", ".join(f"{s} ({h:g}h)" for s, h in top),
            "skills": [s for s, _ in top],
            "hours": [h for _, h in top],
            "allocations": [{"skill": s, "hours": h, "level": lv[s]["level"], "gap": bool(req.get(s, 0) >= 0.5 and lv[s]["level"] < 0.5)} for s, h in best["hours"].items()],
        },
        "skill_rows": skill_rows,
        "coverage_formula": "coverage = sum(w_s * level_s) / sum(w_s)",
        "skill_formula": "base = min(0.70, 0.20 + 0.12*n_docs + 0.05*min(mentions, 6)) + task_bonus",
        "disclaimer": sim["disclaimer"],
        "llm_live": llm.is_live,
    }


@router.get("/agent/stream")
def agent_stream(question: str, target: str = "ai_ml_engineer", days: int | None = None, hpd: float = 3.0):
    def gen():
        for ev in pipeline.run(question, target, days, hpd):
            yield f"data: {json.dumps(ev, default=str)}\n\n"
        yield "event: end\ndata: {}\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@router.get("/eval/run")
def run_eval(k: int = 3):
    return evaluation.run(k)
