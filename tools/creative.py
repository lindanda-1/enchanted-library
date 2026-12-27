"""Route an Enchanted Library creative brief through the pinned external lab."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys

PROJECT = Path(__file__).resolve().parents[1]
LAB = Path(os.environ.get('AI_SKILLS_LAB', PROJECT.parent/'AI-Skills-Lab')).resolve()
REV = 'fcdcbb9d9393315055c270b949a38ce54af40c80'
PLAN_SHA = 'e7a9741a79b5024279306f2478922a335539fc3e4b9e48afff20351971bf2bf9'


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('brief')
    cli.add_argument('--select', nargs='+')
    args = cli.parse_args()
    if not (LAB/'.git').exists():
        cli.error(f'未找到技能库 {LAB}，请参照 docs/SKILLS.md 准备独立检出')
    rev = subprocess.check_output(['git','rev-parse','HEAD'], cwd=LAB, text=True).strip()
    plan = LAB/'.agents/skills/creative-director/scripts/plan.py'
    if rev != REV or not plan.is_file() or hashlib.sha256(plan.read_bytes()).hexdigest() != PLAN_SHA:
        cli.error('需要已核对的 AI-Skills-Lab 版本，详见 docs/SKILLS.md')
    cmd = [sys.executable,'-I','-B',str(plan),args.brief]
    if args.select:
        cmd += ['--select', *args.select]
    return subprocess.run(cmd, cwd=LAB).returncode


if __name__ == '__main__':
    sys.exit(main())
