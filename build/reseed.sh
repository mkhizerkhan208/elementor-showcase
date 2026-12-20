#!/bin/bash
# re-import demo content on the running server: reseed.sh <slug> <port>
J=$(mktemp); U=http://127.0.0.1:$2
curl -s -L -c $J -b $J "$U/wp-admin/tools.php?page=$1-demo" -o $J.html
N=$(grep -o 'name="_wpnonce" value="[^"]*"' $J.html | head -1 | sed 's/.*value="//;s/"//')
curl -s -L -c $J -b $J --data "_wpnonce=$N&go=1" "$U/wp-admin/tools.php?page=$1-demo" | grep -o 'Demo pages imported' || echo "reseed failed (nonce: $N)"
curl -s -H "Cookie: playground_auto_login_already_happened=1" "$U/?clean=1" -o /dev/null
