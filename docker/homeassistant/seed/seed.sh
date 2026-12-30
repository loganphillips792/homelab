#!/bin/sh
# Entrypoint for the homeassistant container. On an empty data dir, start from the files next to
# this script instead of Home Assistant's bare default config, so the Wall dashboard comes back by
# itself. A configuration.yaml that has content is never touched.
if [ ! -s /config/configuration.yaml ]; then
  echo "seed: no configuration.yaml, copying the one from the repo"
  for name in configuration automations scripts scenes; do
    if [ ! -s "/config/$name.yaml" ]; then
      cp "/seed/$name.yaml" "/config/$name.yaml"
    fi
  done
fi
# exec keeps the image's own /init as PID 1, which its s6 supervisor requires.
exec /init
