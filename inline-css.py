#!/usr/bin/env python3
"""Run after editing style.css: copies it, minified, into every page."""
import re,glob,pathlib
os_dir=pathlib.Path(__file__).parent
css=re.sub(r'/\*.*?\*/','',(os_dir/'style.css').read_text(),flags=re.S)
css=re.sub(r'\s*([{};])\s*',r'\1',re.sub(r'\s+',' ',css)).strip()
for f in os_dir.glob('*.html'):
    h=f.read_text()
    c=css.replace('url(./','url(/') if f.name=='404.html' else css.replace('url(./','url(')
    h=re.sub(r'<link rel="stylesheet" href="/?style\.css">|<style id="site-css">.*?</style>',lambda m:'<style id="site-css">'+c+'</style>',h,flags=re.S)
    f.write_text(h)
