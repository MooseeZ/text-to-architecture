from pathlib import Path
import sys,os
ROOT=Path(__file__).resolve().parents[2]
inputs=ROOT/'case'/'inputs'
work=Path(os.environ.get('PLAZA_OUT',ROOT/'runs'/'plaza')).resolve()
if not __debug__:raise RuntimeError('Run Python without -O to keep geometry validation enabled.')
