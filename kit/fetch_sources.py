"""`python3 -I kit/fetch_sources.py [dest]`: fetch every pinned source into `build/sources/` (CITY-KIT-R018)."""
# spec: CITY-KIT-R018
import os
import runpy
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
runpy.run_module("sources", run_name="__main__")
