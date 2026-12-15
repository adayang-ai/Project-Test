# Combine the rendered card pages into a 2-page 5 x 7 in PDF at 300 dpi for printing.
# Usage (from ig-christmas-tiny-doors/): python3 card/make_pdf.py [department]
import os, sys
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'output', *sys.argv[1:2])
pages = [Image.open(os.path.join(out, n + '.png')).convert('RGB') for n in ('front', 'inside')]
pages[0].save(os.path.join(out, 'christmas-card.pdf'), save_all=True, append_images=pages[1:], resolution=300)
print('christmas-card.pdf')
