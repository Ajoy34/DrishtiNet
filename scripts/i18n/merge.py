"""Merge the (en, bn) string tables in phase2_part*.py into messages/en.json and messages/bn.json.
Run from the repo root: python scripts/i18n/merge.py"""
import glob, importlib.util, json, os

def load(path):
    spec = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod.P

def split(node, i):
    if isinstance(node, tuple): return node[i]
    if isinstance(node, list): return [split(n, i) for n in node]
    return {k: split(v, i) for k, v in node.items()}

def deep_merge(dst, src):
    for k, v in src.items():
        if isinstance(v, dict) and isinstance(dst.get(k), dict): deep_merge(dst[k], v)
        else: dst[k] = v

for lang, i in (("en", 0), ("bn", 1)):
    path = f"messages/{lang}.json"
    data = json.load(open(path, encoding="utf-8"))
    for part in sorted(glob.glob("scripts/i18n/phase2_part*.py")):
        deep_merge(data, split(load(part), i))
    json.dump(data, open(path, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
    open(path, "a", encoding="utf-8").write("\n")
    print(path, "keys:", len(data))
