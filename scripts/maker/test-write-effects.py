"""Verify that a successful HTTP response alone cannot certify a write."""
from copy import deepcopy
from pathlib import Path
import runpy
import unittest

verify = runpy.run_path(str(Path(__file__).with_name("verify-write-effects.py")))["verify"]
fixture = [{"width": 390, "firstGesture": "click", "checks": [
    {"phase": "edit", "patchRequests": 1, "statuses": [200], "stored": {"value": 0},
     "rendered": "0", "detailValue": 0},
    {"phase": "invalid", "patchRequests": 0, "visibleError": "Value required"},
]}]


class WriteEffectsTests(unittest.TestCase):
    def test_exact_observations(self):
        actual = deepcopy(fixture)
        actual[0]["checks"][0]["passed"] = False
        self.assertTrue(all(case["passed"] for case in verify(fixture, actual)))

    def test_mismatch_with_success_status(self):
        mutations = [
            ("patchRequests", 2),
            ("stored", {"value": 3}),
            ("rendered", "—"),
            ("detailValue", None),
            ("detailValue", False),
        ]
        for field, value in mutations:
            with self.subTest(field=field, value=value):
                actual = deepcopy(fixture)
                actual[0]["checks"][0][field] = value
                result = verify(fixture, actual)[0]
                self.assertFalse(result["passed"])
                self.assertEqual(result["differences"][0]["field"], field)

    def test_refusal_requires_no_write(self):
        actual = deepcopy(fixture)
        actual[0]["checks"][1]["patchRequests"] = 1
        self.assertFalse(verify(fixture, actual)[1]["passed"])

    def test_created_identity_must_be_present_and_equal(self):
        contract = deepcopy(fixture)
        contract[0]["checks"][0]["sameIdentity"] = ["responseId", "storageId", "detailId"]
        valid = {"responseId": "generated-42", "storageId": "generated-42", "detailId": "generated-42"}
        for update in ({}, {"detailId": "other"}, {"storageId": None},
                       {"responseId": 42}, {key: "" for key in valid}):
            with self.subTest(update=update):
                actual = deepcopy(fixture)
                actual[0]["checks"][0].update(valid | update)
                result = verify(contract, actual)[0]
                self.assertEqual(result["passed"], not update)
                if update:
                    self.assertEqual(result["differences"][0]["field"], "sameIdentity")
        actual = deepcopy(fixture)
        actual[0]["checks"][0].update(responseId="generated-42", detailId="generated-42")
        self.assertFalse(verify(contract, actual)[0]["passed"])

    def test_identity_contract_rejects_repeated_fields(self):
        contract = deepcopy(fixture)
        contract[0]["checks"][0]["sameIdentity"] = ["responseId", "responseId"]
        with self.assertRaises(ValueError):
            verify(contract, fixture)

    def test_failed_write_preserves_the_observed_snapshot(self):
        contract = deepcopy(fixture)
        contract[0]["checks"][1]["unchangedFrom"] = {"phase": "edit", "fields": ["snapshot"]}
        for before, after, expected in (({"deletedAt": "synthetic"}, {"deletedAt": "synthetic"}, True),
                                        ({"deletedAt": "synthetic"}, {"deletedAt": None}, False),
                                        (None, None, False)):
            with self.subTest(before=before, after=after):
                actual = deepcopy(fixture)
                for check, value in zip(actual[0]["checks"], (before,after)):
                    if value is not None:
                        check["snapshot"] = value
                result = verify(contract, actual)[1]
                self.assertEqual(result["passed"], expected)

    def test_unchanged_from_rejects_forward_and_repeated_fields(self):
        for name, fields in (("invalid", ["snapshot"]), ("edit", ["snapshot", "snapshot"])):
            with self.subTest(name=name, fields=fields):
                contract = deepcopy(fixture)
                contract[0]["checks"][1]["unchangedFrom"] = {"phase": name, "fields": fields}
                with self.assertRaises(ValueError):
                    verify(contract, fixture)

    def test_partial_refresh_checks_cache_and_storage_independently(self):
        contract = [{"width": 390, "firstGesture": "retry", "checks": [
            {"phase": "before", "rideVisible": True, "bikeVisible": True, "writes": 0},
            {"phase": "partial", "warning": True, "rideVisible": True, "bikeVisible": False, "writes": 1,
             "unchangedFrom": {"phase": "before", "fields": ["ridesStored"]}},
            {"phase": "confirmed", "warning": False, "rideVisible": True, "bikeVisible": False, "writes": 1},
        ]}]
        snapshot = [{"id": "ride", "archived": True}]
        actual = deepcopy(contract)
        for check in actual[0]["checks"]:
            check.pop("unchangedFrom", None)
            check["ridesStored"] = deepcopy(snapshot)
        self.assertTrue(all(case["passed"] for case in verify(contract, actual)))
        for field, invalid in (("warning", False), ("rideVisible", False), ("bikeVisible", True),
                               ("ridesStored", []), ("writes", 2)):
            with self.subTest(field=field):
                changed = deepcopy(actual)
                changed[0]["checks"][1][field] = invalid
                self.assertFalse(verify(contract, changed)[1]["passed"])

    def test_import_receipt_distinguishes_storage_from_confirmation(self):
        contract = [{"width": 390, "firstGesture": "csv", "checks": [
            {"phase": "partial", "confirmed": True, "unknown": False, "stored": 1, "posts": 1},
            {"phase": "rejected", "confirmed": False, "unknown": False, "noStaleOnSelection": True,
             "posts": 2, "unchangedFrom": {"phase": "partial", "fields": ["stored"]}},
            {"phase": "unreadable", "confirmed": False, "unknown": True, "stored": 2,
             "submitEnabled": False, "posts": 3},
            {"phase": "transport", "confirmed": False, "unknown": True, "submitEnabled": False,
             "posts": 4, "unchangedFrom": {"phase": "unreadable", "fields": ["stored"]}},
        ]}]
        observed = deepcopy(contract)
        for check in observed[0]["checks"]:
            if check.pop("unchangedFrom", None):
                check["stored"] = 1 if check["phase"] == "rejected" else 2
        self.assertTrue(all(case["passed"] for case in verify(contract, observed)))
        for phase, field, wrong in ((1, "confirmed", True), (1, "stored", 2),
                                    (2, "confirmed", True), (2, "stored", 0),
                                    (2, "submitEnabled", True), (3, "posts", 5)):
            with self.subTest(phase=phase, field=field):
                changed = deepcopy(observed)
                changed[0]["checks"][phase][field] = wrong
                self.assertFalse(verify(contract, changed)[phase]["passed"])

    def test_datetime_keeps_the_edited_instant_and_refuses_ambiguous_wall_time(self):
        contract = [{"width": 390, "firstGesture": "datetime", "checks": [
            {"phase": "unchanged", "local": "2026-04-04T12:00", "stored": "2026-04-04T10:00:42.000Z",
             "patches": 1},
            {"phase": "edit", "local": "2026-04-04T14:37", "stored": "2026-04-04T12:37:00.000Z",
             "payload": "2026-04-04T12:37:00.000Z", "patches": 2},
            {"phase": "ambiguous", "errorVisible": True,
             "unchangedFrom": {"phase": "edit", "fields": ["stored", "patches"]}},
        ]}]
        observed = deepcopy(contract)
        observed[0]["checks"][2].pop("unchangedFrom")
        observed[0]["checks"][2].update(stored="2026-04-04T12:37:00.000Z", patches=2)
        self.assertTrue(all(case["passed"] for case in verify(contract, observed)))
        for phase, field, wrong in ((0, "stored", "2026-04-04T10:00:00.000Z"),
                                    (1, "local", "2026-04-04"), (1, "payload", "2026-04-04T14:37"),
                                    (2, "patches", 3), (2, "errorVisible", False)):
            with self.subTest(phase=phase, field=field):
                changed = deepcopy(observed)
                changed[0]["checks"][phase][field] = wrong
                self.assertFalse(verify(contract, changed)[phase]["passed"])

    def test_gpx_receipt_cannot_confirm_unmeasured_distance_or_duration(self):
        track = [{"titre": "Boucle discontinue", "horodatage": "2026-04-04T10:00:00.000Z",
                  "distanceKm": 2.22, "dureeMinutes": 10, "vitesseMoyenne": 13.34}]
        contract = [{"width": 390, "firstGesture": "gpx", "checks": [
            {"phase": "discontinu", "status": 200, "response": {"imported": 1, "skipped": 0},
             "confirmed": True, "new": track, "reread": True},
            {"phase": "invalide", "status": 400, "confirmed": False, "new": [],
             "unchangedFrom": {"phase": "discontinu", "fields": ["stored"]}},
        ]}]
        observations = deepcopy(contract)
        for check in observations[0]["checks"]:
            check.pop("unchangedFrom", None)
            check["stored"] = track
        self.assertTrue(all(result["passed"] for result in verify(contract, observations)))
        for field, invalid in (("distanceKm", 2226.12), ("dureeMinutes", 65), ("vitesseMoyenne", 2054.88)):
            with self.subTest(field=field):
                changed = deepcopy(observations)
                changed[0]["checks"][0]["new"][0][field] = invalid
                self.assertFalse(verify(contract, changed)[0]["passed"])
        self.assertFalse(verify(contract, [{**observations[0], "checks": [
            observations[0]["checks"][0], {**observations[0]["checks"][1], "stored": []},
        ]}])[1]["passed"])

    def test_gpx_speed_agrees_on_write_list_and_detail_including_abstention(self):
        positive = 0.088955941315647
        contract = [{"width": 390, "firstGesture": "gpx", "checks": [
            {"phase": "small-arc", "status": 200,
             "rate": {"stored": positive, "list": positive, "detail": positive}},
            {"phase": "below-bound", "status": 200,
             "rate": {"stored": None, "list": None, "detail": None}},
        ]}]
        observations = deepcopy(contract)
        self.assertTrue(all(result["passed"] for result in verify(contract, observations)))
        for phase, surface, candidate in ((0, "list", 0), (0, "detail", 0.09),
                                          (1, "stored", 13.34), (1, "list", 0)):
            with self.subTest(phase=phase, surface=surface):
                changed = deepcopy(observations)
                changed[0]["checks"][phase]["rate"][surface] = candidate
                self.assertFalse(verify(contract, changed)[phase]["passed"])

    def test_import_affordance_waits_for_confirmed_session_and_preserves_viewer_refusal(self):
        contract = [{"width": 390, "firstGesture": "import-session", "checks": [
            {"phase": "pending", "button": False, "postCount": 0},
            {"phase": "unavailable", "button": False, "retry": True, "postCount": 0},
            {"phase": "recovered", "button": True, "postCount": 0},
            {"phase": "viewer", "button": False, "readStatus": 200,
             "importStatus": 403, "storageUnchanged": True},
        ]}]
        observations = deepcopy(contract)
        self.assertTrue(all(result["passed"] for result in verify(contract, observations)))
        for phase, field, invalid in ((0, "button", True), (1, "retry", False),
                                      (2, "button", False), (3, "importStatus", 200),
                                      (3, "storageUnchanged", False)):
            with self.subTest(phase=phase, field=field):
                changed = deepcopy(observations)
                changed[0]["checks"][phase][field] = invalid
                self.assertFalse(verify(contract, changed)[phase]["passed"])

    def test_settings_export_reports_errors_without_a_download_and_recovers(self):
        contract = [{"width": 390, "firstGesture": "settings-export", "checks": [
            {"phase": "http-error", "alert": True, "downloads": 0, "rowsUnchanged": True},
            {"phase": "bad-shape", "alert": True, "downloads": 0, "rowsUnchanged": True},
            {"phase": "json-retry", "alert": False, "downloads": 1, "rowsUnchanged": True,
             "expectedContent": True},
            {"phase": "empty-csv", "alert": False, "downloads": 1, "rowsUnchanged": True,
             "expectedContent": True},
        ]}]
        observations = deepcopy(contract)
        self.assertTrue(all(result["passed"] for result in verify(contract, observations)))
        for phase, field, invalid in ((0, "alert", False), (1, "downloads", 1),
                                      (2, "alert", True), (2, "rowsUnchanged", False),
                                      (3, "expectedContent", False)):
            with self.subTest(phase=phase, field=field):
                changed = deepcopy(observations)
                changed[0]["checks"][phase][field] = invalid
                self.assertFalse(verify(contract, changed)[phase]["passed"])

    def test_missing_and_duplicate_phases_fail(self):
        for checks in ([], fixture[0]["checks"] * 2):
            with self.subTest(checks=checks):
                actual = deepcopy(fixture)
                actual[0]["checks"] = checks
                with self.assertRaises(ValueError):
                    verify(fixture, actual)

    def test_missing_and_duplicate_runs_fail(self):
        for actual in ([], fixture * 2):
            with self.subTest(actual=actual):
                with self.assertRaises(ValueError):
                    verify(fixture, actual)


if __name__ == "__main__":
    unittest.main()
