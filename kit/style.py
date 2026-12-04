"""Read the kit style file (CITY-KIT-R022.1). The Blender build reads it with json.load."""
# spec: CITY-KIT-R022.1
import json
from pathlib import Path

STYLE_PATH = Path(__file__).resolve().parent / "style" / "style.json"


class BadArgument(ValueError):
    """Refusal code BAD_ARGUMENT."""


def validate_meshlets(meshlets: dict) -> None:
    if meshlets["maxTriangles"] > 512 or meshlets["maxVertices"] > 256:
        raise BadArgument("BAD_ARGUMENT: meshlets.maxTriangles above 512 or maxVertices above 256")


def load_style(path: Path = STYLE_PATH) -> dict:
    style = json.loads(Path(path).read_text(encoding="utf-8"))
    validate_meshlets(style["meshlets"])
    return style
