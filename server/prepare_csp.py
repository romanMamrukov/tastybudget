"""Prepare the two public CSP form fields on the intended Linux or WSL import host."""
import argparse
from ipaddress import IPv4Address
import os
from pathlib import Path
import shutil
import subprocess
import sys
from urllib.request import ProxyHandler, build_opener


def public_ipv4(text):
    ip = IPv4Address(text.strip())
    if not ip.is_global or ip.is_multicast or ip.is_reserved:
        raise ValueError("A globally routable, unicast IPv4 address is required.")
    return str(ip)


def observed_ip():
    # A single observation cannot establish an ISP's address assignment policy.
    with build_opener(ProxyHandler({})).open("https://api.ipify.org", timeout=10) as response:
        return public_ipv4(response.read(64).decode("ascii"))


def key_line(key):
    pub = key.with_name(key.name + ".pub")
    if key.is_symlink() or pub.is_symlink():
        raise ValueError("Refusing a symbolic link at the key path.")
    if not key.exists() and not pub.exists():
        subprocess.run(["ssh-keygen", "-t", "ecdsa", "-b", "521", "-f", str(key),
                        "-C", "tastybudget-csp"], check=True)
    if not key.is_file() or not pub.is_file():
        raise ValueError("Incomplete key pair. Existing files were kept. Check the key path.")
    if key.stat().st_uid != os.getuid() or key.stat().st_mode & 0o077:
        raise ValueError("Use only your own key, with owner-only permissions.")
    # Print only the public key returned by OpenSSH. Never echo arbitrary file content.
    public = subprocess.check_output(["ssh-keygen", "-y", "-f", str(key)], text=True).split()
    if (len(public) < 2 or public[0] != "ecdsa-sha2-nistp521"
            or pub.read_text(encoding="utf-8").split()[:2] != public[:2]):
        raise ValueError("Expected a matching ECDSA P-521 key pair. No files replaced.")
    return " ".join(public[:2]) + " tastybudget-csp"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--confirmed-ip", help="ISP-confirmed fixed outbound IPv4")
    args = parser.parse_args()
    if not sys.platform.startswith("linux") or sys.version_info < (3, 11):
        parser.error("Use Python 3.11+ in Linux or WSL on the intended import host.")
    if os.getuid() == 0:
        parser.error("Run as your regular import account, without sudo.")
    missing = [exe for exe in ("ssh-keygen", "sftp", "flock", "git") if not shutil.which(exe)]
    if missing:
        parser.error("Missing tools: " + ", ".join(missing))
    from zoneinfo import ZoneInfo
    ZoneInfo("Europe/Riga")
    os.umask(0o077)
    ip = observed_ip()
    print("Observed outbound IPv4 (ipify):", ip)
    if not args.confirmed_ip:
        print("Check with your ISP that this public outbound IPv4 is fixed and included.")
        print("After confirmation, rerun with --confirmed-ip", ip)
        return
    if public_ipv4(args.confirmed_ip) != ip:
        raise ValueError("Address mismatch. Check VPN and routing before generating a key.")
    ssh = Path.home() / ".ssh"
    if ssh.is_symlink() or Path(__file__).resolve().parents[1] in ssh.resolve().parents:
        raise ValueError("Use a private SSH directory outside the site.")
    ssh.mkdir(mode=0o700, exist_ok=True)
    if ssh.stat().st_uid != os.getuid() or ssh.stat().st_mode & 0o022:
        raise ValueError("Use an SSH directory owned by you and writable only by you.")
    print("Use a passphrase when prompted. OpenSSH may ask again to verify the pair.")
    line = key_line(ssh / "tastybudget_csp")
    print("\nPubliskā IP adrese\n" + ip)
    print("\nPubliskā autentifikācijas atslēga (521 bitu ECDSA)\n" + line)
    print("\nCopy only the two public values above into section 4. No request has been sent.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, KeyError) as error:
        sys.exit("Setup stopped: " + str(error))
