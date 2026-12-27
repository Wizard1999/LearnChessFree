#!/usr/bin/env python3
"""Shrink Claude Code session transcripts by replacing embedded base64 screenshots with a short placeholder.

Why: a long session with many browser screenshots can reach hundreds of MB (about 60% of it image data), and the desktop app can freeze loading it.
Nothing but the pixels is removed: every message, tool call and result keeps its place.

    python tools/slim_transcripts.py            # report only
    python tools/slim_transcripts.py --apply    # rewrite; originals are kept in ~/.claude/transcript-backups/

Close the Claude app first. Files changed in the last 10 minutes are skipped (they may be open)."""
import json, re, shutil, sys, time
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects"
BACKUP = Path.home() / ".claude" / "transcript-backups"
MIN_IDLE = 600          # seconds since last write before a file is touched
MIN_SIZE = 5 * 1048576  # ignore small transcripts
PLACEHOLDER = "[screenshot removed to keep this transcript small]"

def strip(o):
    """Replace base64 image payloads in place; return the number of characters removed."""
    n = 0
    if isinstance(o, dict):
        if o.get("type") == "base64" and isinstance(o.get("data"), str) and len(o["data"]) > 2000:
            n += len(o["data"]); o["data"] = ""; o["removed"] = PLACEHOLDER
        for v in o.values(): n += strip(v)
    elif isinstance(o, list):
        for v in o: n += strip(v)
    return n

def slim(path, apply):
    out = path.with_suffix(".jsonl.slim"); saved = 0
    with open(path, encoding="utf-8") as f, open(out, "w", encoding="utf-8", newline="\n") as g:
        for line in f:
            if '"base64"' not in line:
                g.write(line if line.endswith("\n") else line + "\n"); continue
            try: o = json.loads(line)
            except ValueError: g.write(line if line.endswith("\n") else line + "\n"); continue
            saved += strip(o); g.write(json.dumps(o, ensure_ascii=False, separators=(",", ":")) + "\n")
    if apply and saved:
        BACKUP.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, BACKUP / f"{path.stem}.{int(time.time())}.jsonl")
        out.replace(path)
    else:
        out.unlink()
    return saved

def main():
    apply = "--apply" in sys.argv
    for p in sorted(ROOT.glob("*/*.jsonl"), key=lambda x: -x.stat().st_size):
        st = p.stat()
        if st.st_size < MIN_SIZE: continue
        if time.time() - st.st_mtime < MIN_IDLE:
            print(f"skip (in use) {p.name}  {st.st_size/1048576:.0f} MB"); continue
        saved = slim(p, apply)
        print(f"{'slimmed' if apply else 'would save'} {p.name}: {st.st_size/1048576:.0f} MB, image data {saved/1048576:.0f} MB")

if __name__ == "__main__":
    main()
