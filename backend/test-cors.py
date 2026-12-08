"""Test the actual Java origin policy in isolation (requires JDK 17+)."""
from pathlib import Path
import os
import subprocess
import tempfile

source = Path(__file__).with_name("ScamChecker.java").read_text()
start = source.index("    static boolean isAllowedOrigin(")
end = source.index("    static void handleCheck(", start)
method = source[start:end]
checks = '''
    public static void main(String[] args) {
        if (!isAllowedOrigin("https://id-preview--e93872fc-bc55-4302-84be-2160572a6e71.lovable.app")) throw new AssertionError("Preview must be allowed");
        if (!isAllowedOrigin("https://e93872fc-bc55-4302-84be-2160572a6e71.lovableproject.com")) throw new AssertionError("Current preview must be allowed");
        if (!isAllowedOrigin("https://scamshield-malaysia-guide.lovable.app")) throw new AssertionError("Published app must be allowed");
        if (!isAllowedOrigin("http://localhost:8080")) throw new AssertionError("Local preview must be allowed");
        if (isAllowedOrigin("https://untrusted.example")) throw new AssertionError("Unconfigured origin must be denied");
        if (isAllowedOrigin(null)) throw new AssertionError("Missing origin must not be reflected");
        if (!isAllowedOrigin("https://checker.example")) throw new AssertionError("Configured origin must be allowed");
        System.out.println("7 Java CORS policy checks passed");
    }
'''
with tempfile.TemporaryDirectory() as directory:
    test = Path(directory) / "CorsChecks.java"
    test.write_text("public class CorsChecks {\n" + method + checks + "\n}")
    subprocess.run(["javac", str(test)], check=True)
    environment = {**os.environ, "SCAM_CHECKER_ALLOWED_ORIGINS": "https://checker.example"}
    subprocess.run(["java", "-cp", directory, "CorsChecks"], check=True, env=environment)