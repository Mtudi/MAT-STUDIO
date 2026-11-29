#!/bin/sh
set -eu
# Railway volumes are mounted after image build and may be owned by root.
chown memo:memo /data
exec gosu memo uvicorn app:app --host 0.0.0.0 --port "${PORT:-8000}" --workers 1
