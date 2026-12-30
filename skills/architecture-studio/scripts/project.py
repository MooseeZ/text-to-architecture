"""Offline project history. Commands never modify the working files."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
import tempfile
from datetime import datetime
from pathlib import Path
from urllib.parse import quote


def require(condition, message):
    if not condition:
        raise ValueError(message)


def now():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def clean(value):
    return " ".join(value.split()).replace("<", "‹").replace(">", "›")


def arg(value):
    value = clean(value)
    require(value, "参数不可为空")
    return value


def relative(name):
    p = Path(name)
    require(p.parts and not p.anchor and ".." not in p.parts
            and p.parts[0].casefold() != "设计记录" and ":" not in name,
            f"必须指定项目内的独立文件或子目录，不能指向记录目录或外部路径 {name}")
    return p.as_posix()


def safe(base, rel):
    path = base / relative(rel)
    require(path.resolve().is_relative_to(base.resolve()) and path.resolve() != base.resolve(),
            f"路径越界 {path}")
    for node in [path, *path.parents]:
        if node == base:
            break
        require(not node.is_symlink() and not getattr(node, "is_junction", lambda: False)(),
                f"请使用普通文件和目录 {node}")
    return path


def sources(root, names):
    def visit(path):
        rel = path.relative_to(root).as_posix()
        safe(root, rel)
        if path.is_dir():
            for child in sorted(path.iterdir()):
                yield from visit(child)
        else:
            require(path.is_file(), f"未找到文件 {path}")
            yield rel, path
    found = {}
    for name in names:
        items = list(visit(safe(root, name)))
        require(items, f"目录中没有可归档文件 {name}")
        found.update(items)
    return found


def atomic(path, text):
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                     delete=False) as tmp:
        tmp.write(text)
    os.replace(tmp.name, path)


def copy_verified(entries, target):
    require(not target.exists(), f"目标已存在，保留原状 {target}")
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        stage = Path(tmp) / "contents"
        stage.mkdir()
        result = {}
        for name, (source, expected) in entries.items():
            out = safe(stage, name)
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, out)
            result[name] = digest(out)
            require(result[name] == (expected or digest(source)), f"文件内容已变化 {name}")
        stage.rename(target)
    return result


def get(items, key):
    require(key in items, f"不存在的编号 {key}")
    return items[key]


def progress(data):
    releases, rounds = data["versions"], data["rounds"]
    current = data["current"]
    lines = ["# " + data["name"], "", f"当前正式版　{current or '尚未发布'}", ""]
    last = next(reversed(rounds), None)

    def files(kind, ident, entries):
        for name in entries:
            source = f" · 来自 {entries[name]}" if kind == "正式版" else ""
            label = name.replace("[", "［").replace("]", "］")
            lines.append(f"- [{label}]({quote(kind + '/' + ident + '/' + name)}){source}")
        lines.append("")

    def show_round(key):
        item = rounds[key]
        lines.extend([f"### {key} · 阶段 {item['stage']} · {item['summary']}", "",
                      f"{item['time']} · 正式基准 {item['base'] or '无'}", "",
                      "检查　" + item["check"], ""])
        if key != last:
            lines.extend(["当轮待核及待同步　" + item["pending"], ""])
        files("工作稿", key, item["files"])

    def show_release(key):
        item = releases[key]
        lines.extend([f"### {key} · {item['time']}", "", "确认范围　" + item["approval"], ""])
        if item["retired"]:
            lines.extend(["本版停止引用　" + "、".join(item["retired"]), ""])
        files("正式版", key, item["files"])

    if data["pending"]:
        lines += ["待核及待同步　" + data["pending"], ""]
    if last:
        lines += ["## 最新工作稿", ""]
        show_round(last)
    if current:
        lines += ["## 正式成果", ""]
        show_release(current)
    if data["notes"]:
        lines += ["## 决策记录", ""]
        lines += [f"- {n['time']} · {n['at']} · {n['decision']} · 当时待核　{n['pending']}"
                  for n in reversed(data["notes"])]
        lines.append("")
    if len(rounds) > 1 or len(releases) > 1:
        lines += ["<details><summary>历史版本与工作稿</summary>", ""]
        for key in reversed(releases):
            if key != current:
                show_release(key)
        for key in reversed(rounds):
            if key != last:
                show_round(key)
        lines += ["</details>", ""]
    return "\n".join(lines)


def fingerprint(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def check_report(path, data):
    require(path.is_file() and not path.is_symlink(), "进展文件缺失，请先核对记录")
    text = path.read_text(encoding="utf-8")
    saved = data.get("report_hash")
    require(fingerprint(text) == saved if saved else text == progress(data),
            "进展文件与存档时不一致，请先保留并核对手工变更")


def main(a):
    root = a.project.resolve()
    vault = root / "设计记录"
    index = vault / "记录.json"
    report = vault / "进展.md"
    require(not vault.is_symlink() and vault.resolve() == vault, "记录目录必须位于项目中")
    if a.command == "init":
        require(not vault.exists(), "设计记录已存在，保留原状，请查看 status 或原有索引")
        vault.mkdir(parents=True)
        data = dict(format=1, name=a.name, current="", rounds={}, versions={}, notes=[], pending="")
    else:
        if a.command == "status" and not index.is_file():
            print("尚未初始化，先检查是否已有项目索引。")
            return
        require(index.is_file() and not index.is_symlink(), "未发现有效项目记录")
        data = json.loads(index.read_text(encoding="utf-8"))
        require(data.get("format") == 1, "无法识别此索引")
    rounds, versions, head = data["rounds"], data["versions"], data["current"]
    current = versions[head]["files"] if head else {}
    if a.command == "status":
        print(progress(data), end="")
        return

    def archive(kind, key):
        require(key[:1] in ("V", "R") and key[1:].isdigit(), "无效的记录编号")
        return safe(vault, kind + "/" + key)

    def materials(version):
        results = {}
        for name, owner in version.items():
            expected = get(get(rounds, owner)["files"], name)
            source = safe(archive("工作稿", owner), name)
            results[name] = source, expected
        return results

    if a.command == "verify":
        for key, item in rounds.items():
            for name, expected in item["files"].items():
                source = safe(archive("工作稿", key), name)
                require(digest(source) == expected, f"工作稿与记录不符 {source}")
        for key, item in versions.items():
            for name, (_, expected) in materials(item["files"]).items():
                source = safe(archive("正式版", key), name)
                require(digest(source) == expected, f"正式版与记录不符 {source}")
        check_report(report, data)
        print(f"已核对 {len(rounds)} 轮工作稿和 {len(versions)} 个正式版本。")
        return
    if a.command == "restore":
        version = get(versions, a.version)
        folder = safe(vault, "回溯/" + a.version + datetime.now().strftime("-%Y%m%d-%H%M%S-%f"))
        folder.parent.mkdir(exist_ok=True)
        entries = {name: (safe(archive("正式版", a.version), name), expected)
                   for name, (_, expected) in materials(version["files"]).items()}
        copy_verified(entries, folder)
        print(folder)
        return
    lock = vault / ".lock"
    with lock.open("x") as f:
        f.write(str(os.getpid()))
    try:
        if a.command != "init":
            require(json.loads(index.read_text(encoding="utf-8")) == data, "项目记录已变化，请重新读取")
            check_report(report, data)
        if a.command == "record":
            entries = sources(root, a.file)
            key = f"R{len(rounds)+1:03d}"
            folder = archive("工作稿", key)
            folder.parent.mkdir(exist_ok=True)
            hashes = copy_verified({n: (p, None) for n, p in entries.items()}, folder)
            rounds[key] = dict(time=now(), base=head, files=hashes, summary=a.summary,
                               stage=a.stage, check=a.check, pending=a.pending)
            data["pending"] = a.pending
            print(folder)
        if a.command == "note":
            data["notes"].append(dict(time=now(), at=next(reversed(rounds), "立项"),
                                      decision=a.decision, pending=a.pending))
            data["pending"] = a.pending
        if a.command == "publish":
            selected = get(rounds, a.round)
            require(selected["base"] == head, "正式基准已经变化，先比较差异并重新登记一轮")
            names = list(selected["files"]) if a.all_reviewed else [relative(n) for n in a.file]
            retired = [relative(n) for n in a.retire]
            require(not set(names).intersection(retired), "同一文件不能同时发布和停用")
            merged = current.copy()
            omitted = [n for n in selected["files"] if n not in names and n not in retired]
            for name in retired:
                require(name in merged, f"正式版无此文件 {name}")
                del merged[name]
            for name in names:
                expected = get(selected["files"], name)
                require(digest(safe(root, name)) == expected, f"工作文件与送审稿不一致 {name}")
                merged[name] = a.round
            require(len(set(n.casefold() for n in merged)) == len(merged), "文件路径大小写冲突")
            key = f"V{len(versions)+1:03d}"
            folder = archive("正式版", key)
            folder.parent.mkdir(exist_ok=True)
            copy_verified(materials(merged), folder)
            versions[key] = dict(time=now(), files=merged, approval=a.approval,
                                 previous=head, retired=retired)
            data["current"] = key
            if a.pending:
                data["pending"] = a.pending
            if omitted:
                data["pending"] = ("本次未发布 " + "、".join(omitted) +
                                   ("。"+data["pending"] if data["pending"] not in ("无","") else ""))
            print(folder)
        rendered = progress(data)
        data["report_hash"] = fingerprint(rendered)
        atomic(index, json.dumps(data, ensure_ascii=False, indent=2) + "\n")
        atomic(report, rendered)
        print(report)
    finally:
        lock.unlink()


def options():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("init").add_argument("--name", type=arg, required=True)
    commands.add_parser("status")
    commands.add_parser("verify")
    record = commands.add_parser("record")
    record.add_argument("--stage", choices=[f"{i:02d}" for i in range(1, 9)], required=True)
    record.add_argument("--summary", type=arg, required=True)
    record.add_argument("--check", type=arg, required=True)
    record.add_argument("--file", action="append", required=True)
    note = commands.add_parser("note")
    note.add_argument("--decision", type=arg, required=True)
    for command in (record, note):
        command.add_argument("--pending", type=arg, required=True)
    publish = commands.add_parser("publish")
    publish.add_argument("--round", required=True)
    publish.add_argument("--approval", type=arg, required=True)
    publish.add_argument("--pending", type=arg)
    publish.add_argument("--retire", action="append", default=[])
    group = publish.add_mutually_exclusive_group(required=True)
    group.add_argument("--file", action="append")
    group.add_argument("--all-reviewed", action="store_true")
    commands.add_parser("restore").add_argument("version")
    return parser.parse_args()


if __name__ == "__main__":
    try:
        main(options())
    except (ValueError, OSError, KeyError) as e:
        sys.exit(f"操作未完成：{e}")