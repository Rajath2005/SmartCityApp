"""Exercise the beginner walkthrough against a fresh database with four starter places."""

import os
import subprocess
import sys
from uuid import uuid4


def main():
    username = "reader" + uuid4().hex[:8]
    password = "PracticeOnly1!"
    steps = [
        "0", "",  # Public stats, then Enter to return.
        "1", username, password, username + "@example.invalid",
        "2", username, password, "",  # Continue past Place of the Day.
        "3", "3", "mUs", "4",  # Search by name, then return.
        "4", "1", "4", "3", "4", "1",  # View Central Park, City Museum, Central Park.
        "5", "9", "", "8", "3",  # Recently Viewed, Recent Searches, log out, exit.
    ]
    command = sys.argv[1:] or ["java", "-jar", "target/app.jar"]
    result = subprocess.run(
        command,
        input="\n".join(steps) + "\n",
        capture_output=True,
        encoding="utf-8",
        env={**os.environ, "SMTP_USER": "", "SMTP_PASSWORD": "", "SMTP_FROM": ""},
        timeout=600,
    )
    if result.returncode:
        raise SystemExit(result.stdout + result.stderr)

    output = result.stdout
    try:
        stats = output.split("Total Attractions", 1)[1].splitlines()[0]
        assert stats.split(":")[1].strip(" ║") == "4"
        assert f"User '{username}' registered successfully" in output
        assert f"Welcome back, {username}!" in output
        results = output.split("Search Results for Name: mUs", 1)[1].split("===== Search Places", 1)[0]
        assert "City Museum" in results and "Central Park" not in results
        history = output.split("===== RECENTLY VIEWED PLACES =====", 1)[1].split("===== User Menu", 1)[0]
        names = [line.strip() for line in history.splitlines() if "Name:" in line]
        assert names == ["Name: Central Park", "Name: City Museum"]
        recent_searches = output.split("===== RECENT SEARCHES =====", 1)[1].split("===== User Menu", 1)[0]
        assert "mUs" in recent_searches
        assert "Exiting Smart City Guide. Goodbye!" in output
    except (IndexError, AssertionError):
        print(output, file=sys.stderr)
        raise
    print("Passed starter stats, registration, partial-name search, and Recently Viewed.")


if __name__ == "__main__":
    main()
