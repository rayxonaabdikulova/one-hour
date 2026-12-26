import os
import subprocess
import sys


def run(args, env):
    subprocess.check_call(args, env=env)


def main():
    env = os.environ.copy()
    unpooled = env.get("DATABASE_URL_UNPOOLED") or env.get("POSTGRES_URL_NON_POOLING")
    if unpooled:
        env["DATABASE_URL"] = unpooled

    if env.get("VERCEL") and not env.get("DATABASE_URL"):
        raise SystemExit("DATABASE_URL Vercel build uchun kerak.")

    run([sys.executable, "manage.py", "migrate", "--noinput"], env)
    run([sys.executable, "manage.py", "seed_bir_soat"], env)
    if env.get("OWNER_ADMIN_EMAIL") and env.get("OWNER_ADMIN_PASSWORD") and env.get("OWNER_ADMIN_PHONE"):
        run([sys.executable, "manage.py", "ensure_owner_admin"], env)


if __name__ == "__main__":
    main()
