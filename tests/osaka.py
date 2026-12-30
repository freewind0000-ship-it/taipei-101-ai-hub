"""Run python tests/osaka.py with Playwright and Chromium installed."""
from pathlib import Path
import os
from shutil import which
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

HTML = (Path(__file__).resolve().parents[1] / 'trips/osaka-2027/index.html').read_text(encoding='utf-8')
BUDGET = [12580, 16200, 71300, 1000, 101080]
DEST = {
    'nakanoshima': 'Nakanoshima Museum of Art Osaka',
    'publichall': 'Osaka City Central Public Hall',
    'kitahama': 'NORTHSHORE Kitahama Osaka',
    'gokan': 'GOKAN Kitahama Main Store Osaka',
    'tenmangu': 'Osaka Tenmangu Shrine',
    'tenjin': 'Tenjinbashisuji Shopping Street 2-chome Osaka',
    'harukas': 'Harukas 300 Observatory Osaka',
    'rikyu': 'Rikyu Abeno Harukas Dining Osaka',
}

def query(link):
    u = urlparse(link.get_attribute('href'))
    assert (u.scheme, u.netloc, u.path) == ('https', 'www.google.com', '/maps/search/')
    params = parse_qs(u.query)
    assert params['api'] == ['1'] and len(params['query']) == 1
    return params['query'][0]

def check(page, width):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(HTML)
    page.evaluate('document.fonts.ready')
    pins = page.evaluate('MAP_PINS')
    loc = page.locator
    def press(el):
        el.tap() if width == 375 else el.click()
    def budget(rate):
        assert loc('.b-jpy').all_text_contents() == [f'¥{v:,}' for v in BUDGET]
        assert loc('.b-twd').all_text_contents() == [f'約 NT${int(v*rate+.5):,}' for v in BUDGET]
        assert loc('#cover-total-twd').inner_text().startswith(f'約 NT${int(101080*rate+.5):,}')
    budget(.21)
    assert len(pins) == len({p['id'] for p in pins}) == 23
    assert len({p['query'] for p in pins}) == 23
    assert all(label in actual for label, actual in zip(
        ['交通', '門票', '餐飲', '寄物', '總計'], loc('.b-label').all_text_contents(), strict=True))
    sums = page.evaluate("""() => ITINERARY.map(d => d.items.reduce((s,i) => s+i.jpy,0))""")
    assert sums == [20620,20640,25960,22060,11800]
    press(loc('input[type=checkbox]').first)
    for invalid in ['', '0.01', '0.36']:
        loc('#fx-rate').fill(invalid)
        budget(.21)
    loc('#fx-rate').fill('0.21')
    checks = 0
    expected_links = {
        '中之島美術館': 'nakanoshima', '中央公會堂': 'publichall',
        'NORTHSHORE 北濱': 'kitahama', '五感北濱本館': 'gokan',
        '大阪天滿宮': 'tenmangu', '天神橋筋南段': 'tenjin',
    }
    for label, key in expected_links.items():
        assert query(loc('.item-gmap').filter(has_text=label)) == DEST[key]
    for key, title in [('harukas', '300 展望台'), ('rikyu', '厚切炭烤牛舌大餐')]:
        row = loc('tr').filter(has=loc('.item-title').filter(has_text=title))
        assert query(row.locator('.item-gmap')) == DEST[key]
    for day in ['all',1,2,3,4,5,'all']:
        press(loc(f'.day-pill[data-day="{day}"]'))
        assert loc('.day-pill.is-active').get_attribute('data-day') == str(day)
        assert loc('.day-block').count() == (5 if day == 'all' else 1)
        if day != 'all':
            assert f'Day {day}' in loc('.day-header').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        clashes = page.evaluate("""() => {
          const nodes = [...document.querySelectorAll('#osaka-map-svg text, .pin-bg')];
          const boxes = nodes.map(n => n.getBoundingClientRect());
          const svg = document.querySelector('#osaka-map-svg').getBoundingClientRect();
          const bad = boxes.filter(b => b.left < svg.left || b.right > svg.right ||
            b.top < svg.top || b.bottom > svg.bottom).map(b => b.toJSON());
          nodes.forEach((a,i) => nodes.slice(i+1).forEach((b,j) => {
            if (a.closest('.map-pin') && a.closest('.map-pin') === b.closest('.map-pin')) return;
            const x=boxes[i], y=boxes[i+j+1];
            if (x.left<y.right && y.left<x.right && x.top<y.bottom && y.top<x.bottom)
              bad.push([a.textContent,b.textContent]);
          }));
          return bad;
        }""")
        if os.getenv('OSAKA_SCREENSHOTS') and day in ['all', 3]:
            loc('#osaka-map-svg').screenshot(path=f'/tmp/map{width}-{day}.png')
            loc('.day-block').first.screenshot(path=f'/tmp/table{width}-{day}.png')
        assert not clashes, (width,day,len(clashes),clashes[:4])
        links = {query(a) for a in loc('.item-gmap').all()}
        for i, pin in enumerate(pins):
            if day != 'all' and pin['day'] not in [0,day]:
                continue
            press(loc('.map-pin').nth(i).locator('circle'))
            assert loc('#ins-title').inner_text() == pin['name']
            q = query(loc('#ins-gmap'))
            assert q == DEST.get(pin['id'],pin['query'])
            if pin['id'] in DEST:
                assert q in links
            checks += 1
        if day == 'all':
            assert set(DEST.values()) <= links
            assert DEST.keys() <= {p['id'] for p in pins}
        for rate in [.15,.25,.35,.21]:
            loc('#fx-rate').fill(str(rate))
            budget(rate)
            if day in ['all',1]:
                assert loc('input[type=checkbox]').first.is_checked()
            if day != 'all':
                total = sums[day-1]
                assert f'¥{total:,}' in loc('.day-cost-pill').inner_text()
                assert f'NT${int(total*rate+.5):,}' in loc('.day-cost-pill').inner_text()
    assert not errors, errors
    print(width, checks, 'pin selections passed')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for width in [375,1440]:
        page = browser.new_page(viewport={'width':width,'height':850},
                                has_touch=width==375, is_mobile=width==375)
        check(page,width)
        page.close()
    browser.close()
