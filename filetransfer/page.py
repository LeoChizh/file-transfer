"""The one page the phone sees: an upload form and what has arrived so far.

The markup, styles and script live in static/ as real files; this module
only fills in the listing and the certificate block.
"""
import html
import pathlib
import urllib.parse

STATIC = pathlib.Path(__file__).parent / "static"

TEMPLATE = (STATIC / "page.html").read_text(encoding="utf-8")
CA_BLOCK = (STATIC / "ca.html").read_text(encoding="utf-8")

# served next to the page, behind the same token gate: name -> (content type, body)
ASSETS = {
    "style.css": ("text/css; charset=utf-8",
                  (STATIC / "style.css").read_bytes()),
    "app.js": ("text/javascript; charset=utf-8",
               (STATIC / "app.js").read_bytes()),
}


def render(names, ca=False):
    """The page listing these file names, as bytes ready to write."""
    if names:
        listing = "".join(
            f'<li><a href="{urllib.parse.quote(n)}">{html.escape(n)}</a></li>'
            for n in names
        )
    else:
        listing = "<li><em>empty</em></li>"
    body = TEMPLATE.replace("__LISTING__", listing)
    return body.replace("__CA__", CA_BLOCK if ca else "").encode("utf-8")
