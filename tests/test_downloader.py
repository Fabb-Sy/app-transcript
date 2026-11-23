import unittest
from app.core.downloader import MediaDownloader


class TestMediaDownloader(unittest.TestCase):
    def test_platform_identification(self):
        cases = [
            ("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "YouTube"),
            ("https://youtu.be/dQw4w9WgXcQ", "YouTube"),
            ("https://www.tiktok.com/@user/video/123456789", "TikTok"),
            ("https://www.instagram.com/reel/C123456/", "Instagram"),
            ("https://x.com/user/status/123456", "Twitter/X"),
            ("https://twitter.com/user/status/123456", "Twitter/X"),
            ("https://www.facebook.com/watch/?v=123456", "Facebook"),
            ("https://fb.watch/abcd/", "Facebook"),
            ("https://example.com/audio.mp3", "Generic/Web"),
        ]
        for url, expected in cases:
            with self.subTest(url=url):
                self.assertEqual(MediaDownloader.identify_platform(url), expected)


if __name__ == "__main__":
    unittest.main()
