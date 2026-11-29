import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('site_build', ROOT / 'scripts/build.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class BuildTests(unittest.TestCase):
    def test_reproducible_build(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            self.assertEqual(builder.build(a), builder.build(b))

    def test_disabled_services_do_not_expand_csp(self):
        with tempfile.TemporaryDirectory() as output, patch.object(builder, 'configuration', return_value={'formspreeEndpoint': '', 'ga4MeasurementId': ''}):
            files = builder.build(output)
            home = files['index.html'].decode()
            self.assertNotIn('connect-src https://formspree.io', home)
            self.assertNotIn('script-src https://www.googletagmanager.com', home)
            self.assertIn('not currently enabled', files['privacy.html'].decode())
            self.assertIn('window.location.replace', files['404.html'].decode())

    def test_enabled_services_and_deferred_config_order(self):
        with tempfile.TemporaryDirectory() as output, patch.object(builder, 'configuration', return_value={'formspreeEndpoint': 'https://formspree.io/f/example', 'ga4MeasurementId': 'G-EXAMPLE'}):
            files = builder.build(output)
            home = files['index.html'].decode()
            self.assertIn('connect-src https://', home)
            self.assertIn('https://formspree.io', home)
            self.assertIn('https://www.googletagmanager.com', home)
            self.assertLess(home.index('/assets/site-config.'), home.index('/assets/analytics.'))
            self.assertLess(home.index('/assets/site-config.'), home.index('/assets/script.'))
            self.assertIn('Direct inquiry form is enabled'.lower(), files['privacy.html'].decode().lower())
            self.assertIn('<script defer src="/assets/script.', home)


if __name__ == '__main__':
    unittest.main()
