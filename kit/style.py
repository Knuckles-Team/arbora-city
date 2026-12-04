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


def budget_category(style: dict, group: str, extent) -> str:
    """The budget category of a family built in output `group` with Blender extent `(dx, dy, dz)` (CITY-KIT-R004).

    The output group is where the GLB is written; the category is the key of `budgets` and
    `lodDistancesM` the family is held to. A group whose families differ in scale maps to
    `{ small, large, tall? }` and is told apart by the extent against `thresholds`.
    """
    cmap = style["categoryMap"]
    category = cmap["groups"].get(group)
    if category is None:
        raise BadArgument("BAD_ARGUMENT: no budget category for group %s" % group)
    if isinstance(category, str):
        return category
    limits = cmap["thresholds"]
    if "tall" in category and extent[2] >= limits["skyscraperMinHeightM"]:
        return category["tall"]
    return category["large"] if max(extent[0], extent[1]) >= limits["largeMinSideM"] else category["small"]
