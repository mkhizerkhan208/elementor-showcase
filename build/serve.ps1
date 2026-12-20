param([string]$site = 'pipwire', [int]$port = 9410)
$root = Split-Path $PSScriptRoot
# Path to the WordPress Playground CLI (npm i @wp-playground/cli). Set PLAYGROUND_CLI to use another copy.
$cli = if ($env:PLAYGROUND_CLI) { $env:PLAYGROUND_CLI } else { Join-Path (Split-Path $root) 'Halden WordPress\node_modules\@wp-playground\cli\wp-playground.js' }
node $cli server --port $port `
  --mount-dir "$root\vendor\elementor" /wordpress/wp-content/plugins/elementor `
  --mount-dir "$root\vendor\hello-elementor" /wordpress/wp-content/themes/hello-elementor `
  --mount-dir "$root\$site\plugin\$site-core" "/wordpress/wp-content/plugins/$site-core" `
  --blueprint "$root\$site\blueprint.json" --login
