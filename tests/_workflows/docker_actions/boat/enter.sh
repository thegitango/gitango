#!/bin/sh
echo "$1 $2 $INPUT_NAME $COLOR $SHAPE"
echo "$PWD $TANGO_REPOSITORY $TANGO_WORKSPACE"
echo "word=aye" >> "$TANGO_OUTPUT"
echo "FROM_BOAT=ahoy" >> "$TANGO_ENV"
echo "harbour=north" >> "$TANGO_STATE"
echo "from the boat" > made-by-boat
