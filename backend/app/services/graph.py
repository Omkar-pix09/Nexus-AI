from . import skills
from .roles import requirements


def build(target: str = "ai_ml_engineer") -> dict:
    from . import simulator

    name, req = requirements(target)
    lv = skills.levels()
    ev = skills.evidence()
    sim7 = simulator.simulate(target, 7, 3.0)
    sim30 = simulator.simulate(target, 30, 3.0)
    opt7 = next(p for p in sim7["plans"] if p["id"] == "gap_optimised")
    opt30 = next(p for p in sim30["plans"] if p["id"] == "gap_optimised")

    nodes = [{"id": "goal", "type": "goal", "label": name, "level": 1.0, "weight": 1.0}]
    edges = []
    active = set(req) | {s for s, e in ev.items() if e}
    for p in list(active):
        active |= set(skills.PREREQS.get(p, [])) if lv[p]["level"] > 0 or p in req else set()
    for s in sorted(active):
        w = req.get(s, 0.0)
        info = lv[s]
        lvl = info["level"]
        items = ev.get(s, [])
        nodes.append({
            "id": f"skill:{s}",
            "type": "skill",
            "label": s,
            "group": skills.TAXONOMY[s]["cat"],
            "level": lvl,
            "evidence_level": info["evidence_level"],
            "bonus": info["bonus"],
            "weight": w,
            "gap": bool(w >= 0.5 and lvl < 0.5),
            "evidence_count": info["evidence_count"],
            "source": info["source"],
            "formula": info["formula"],
            "level_after_7d": round(opt7["skills_after"].get(s, lvl), 3),
            "level_after_30d": round(opt30["skills_after"].get(s, lvl), 3),
            "hours_7d": opt7["hours"].get(s, 0.0),
            "hours_30d": opt30["hours"].get(s, 0.0),
            "evidence_items": [
                {
                    "doc_id": it["doc_id"],
                    "doc_name": it["doc_name"],
                    "mentions": it["mentions"],
                    "snippet": it["snippet"],
                }
                for it in items
            ],
            "prereqs": list(skills.PREREQS.get(s, [])),
        })
        if w > 0:
            edges.append({"source": f"skill:{s}", "target": "goal", "type": "required", "weight": w})
        for p in skills.PREREQS.get(s, []):
            if p in active:
                edges.append({"source": f"skill:{p}", "target": f"skill:{s}", "type": "prerequisite", "weight": 0.3})
    docs: dict[str, dict] = {}
    for s, items in ev.items():
        for it in items:
            docs.setdefault(it["doc_id"], {"id": f"doc:{it['doc_id']}", "type": "evidence", "label": it["doc_name"], "level": 0.5, "weight": 0})
            edges.append({"source": f"doc:{it['doc_id']}", "target": f"skill:{s}", "type": "evidences", "weight": min(1.0, it["mentions"] / 5)})
    nodes += list(docs.values())
    from ..core.db import db

    with db() as conn:
        for t in conn.execute("SELECT * FROM tasks WHERE done=0"):
            if f"skill:{t['skill']}" in {n["id"] for n in nodes}:
                nodes.append({"id": f"task:{t['id']}", "type": "task", "label": t["title"], "level": 0.3, "weight": 0})
                edges.append({"source": f"task:{t['id']}", "target": f"skill:{t['skill']}", "type": "improves", "weight": 0.4})
    gaps = sorted([n for n in nodes if n.get("gap")], key=lambda n: -n["weight"])
    return {
        "target": target,
        "target_name": name,
        "nodes": nodes,
        "edges": edges,
        "gaps": [g["label"] for g in gaps],
        "coverage_now": sim30["coverage_now"],
        "coverage_after_7d": opt7["coverage_after"],
        "coverage_after_30d": opt30["coverage_after"],
        "projection_source": "Calculated from simulator.simulate(target, 7|30, 3.0) gap_optimised plan",
    }
