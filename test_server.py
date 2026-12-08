import unittest
from unittest.mock import patch

import server


class GameRulesTests(unittest.TestCase):
    def test_each_choice_pair_has_the_expected_outcome(self):
        expected = {
            ("rock", "rock"): "draw",
            ("rock", "paper"): "loss",
            ("rock", "scissors"): "win",
            ("paper", "rock"): "win",
            ("paper", "paper"): "draw",
            ("paper", "scissors"): "loss",
            ("scissors", "rock"): "loss",
            ("scissors", "paper"): "win",
            ("scissors", "scissors"): "draw",
        }

        for choices, outcome in expected.items():
            with self.subTest(choices=choices):
                self.assertEqual(server.determine_outcome(*choices), outcome)

    def test_computer_choice_is_randomized(self):
        for computer_choice in server.CHOICES:
            with self.subTest(computer_choice=computer_choice):
                with patch("server.random.choice", return_value=computer_choice):
                    result = server.play_round("rock")
                self.assertEqual(result["computerChoice"], computer_choice)

    def test_invalid_player_choice_is_rejected(self):
        with self.assertRaises(ValueError):
            server.play_round("lizard")


if __name__ == "__main__":
    unittest.main()
