<?php
/**
 * Plugin Name: Pipwire Core
 * Description: Custom Elementor widgets, global styles and one-click demo content for the Pipwire concept site. Works with the free version of Elementor.
 * Version: 1.0.0
 * Author: Muhammad Khizr Khan
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Text Domain: pipwire
 */

defined( 'ABSPATH' ) || exit;

define( 'PIPWIRE_VER', '1.0.0' );
define( 'PIPWIRE_DIR', plugin_dir_path( __FILE__ ) );
define( 'PIPWIRE_URL', plugin_dir_url( __FILE__ ) );

/* Widgets ------------------------------------------------------------- */

add_action( 'elementor/elements/categories_registered', function ( $m ) {
	$m->add_category( 'pipwire', array( 'title' => 'Pipwire', 'icon' => 'eicon-star' ) );
} );

add_action( 'elementor/widgets/register', function ( $m ) {
	require_once PIPWIRE_DIR . 'widgets/widgets.php';
	foreach ( pipwire_widgets() as $class ) {
		$m->register( new $class() );
	}
} );

/* Assets -------------------------------------------------------------- */

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'pipwire', PIPWIRE_URL . 'assets/site.css', array(), filemtime( PIPWIRE_DIR . 'assets/site.css' ) );
	wp_enqueue_script( 'pipwire', PIPWIRE_URL . 'assets/site.js', array(), filemtime( PIPWIRE_DIR . 'assets/site.js' ), array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_add_inline_script( 'pipwire', 'window.SITE=' . wp_json_encode( array( 'rest' => esc_url_raw( rest_url( 'pipwire/v1/' ) ) ) ) . ';', 'before' );
}, 20 );

// Self-hosted fonts only: no request to Google Fonts.
add_filter( 'elementor/frontend/print_google_fonts', '__return_false' );
add_filter( 'elementor/fonts/additional_fonts', function ( $f ) {
	$f['Schibsted Grotesk'] = 'system';
	return $f;
} );
add_action( 'wp_head', function () {
	echo '<link rel="preload" href="' . esc_url( PIPWIRE_URL . 'assets/font.woff2' ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	echo '<meta name="description" content="' . esc_attr( 'Windows servers for forex traders, hosted in the same metro area as the broker. A concept site built with Elementor.' ) . '">' . "\n";
	echo '<meta name="theme-color" content="#F7BFA9">' . "\n";
	echo '<link rel="icon" type="image/svg+xml" href="' . esc_url( PIPWIRE_URL . 'assets/icon.svg' ) . '">' . "\n";
}, 2 );
add_filter( 'show_admin_bar', function ( $s ) { return isset( $_GET['clean'] ) ? false : $s; } ); // phpcs:ignore WordPress.Security.NonceVerification

/* Header and footer are normal Elementor templates (Templates > Saved). */

function pipwire_part( $which ) {
	$id = (int) get_option( 'pipwire_' . $which );
	if ( $id && did_action( 'elementor/loaded' ) ) {
		echo \Elementor\Plugin::$instance->frontend->get_builder_content_for_display( $id, true ); // phpcs:ignore WordPress.Security.EscapeOutput
	}
}
add_action( 'elementor/page_templates/canvas/before_content', function () {
	echo '<a class="skip" href="#main">' . esc_html__( 'Skip to content', 'pipwire' ) . '</a>';
	pipwire_part( 'header' );
	echo '<main id="main">';
} );
add_action( 'elementor/page_templates/canvas/after_content', function () {
	echo '</main>';
	pipwire_part( 'footer' );
} );

/* Enquiries: private post type + REST route --------------------------- */

add_action( 'init', function () {
	register_post_type( 'pipwire_enquiry', array(
		'labels'       => array( 'name' => 'Enquiries', 'singular_name' => 'Enquiry' ),
		'public'       => false,
		'show_ui'      => true,
		'menu_icon'    => 'dashicons-email-alt',
		'supports'     => array( 'title', 'editor' ),
		'capabilities' => array( 'create_posts' => 'do_not_allow' ),
		'map_meta_cap' => true,
	) );
} );

add_action( 'rest_api_init', function () {
	register_rest_route( 'pipwire/v1', '/enquiry', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => function ( WP_REST_Request $r ) {
			if ( '' !== (string) $r->get_param( 'company_site' ) ) { // Honeypot.
				return array( 'ok' => true );
			}
			$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
			$key = 'pipwire_rl_' . md5( $ip );
			$n   = (int) get_transient( $key );
			if ( $n >= 6 ) {
				return new WP_Error( 'rate', 'Too many messages from this connection. Try again in an hour.', array( 'status' => 429 ) );
			}
			$name  = sanitize_text_field( (string) $r->get_param( 'name' ) );
			$email = sanitize_email( (string) $r->get_param( 'email' ) );
			if ( '' === $name ) {
				return new WP_Error( 'name', 'Enter your name.', array( 'status' => 400 ) );
			}
			if ( ! is_email( $email ) ) {
				return new WP_Error( 'email', 'Enter an email address we can reply to.', array( 'status' => 400 ) );
			}
			$body = "Email: $email\n";
			foreach ( (array) $r->get_param( 'fields' ) as $k => $v ) {
				$body .= sanitize_text_field( (string) $k ) . ': ' . sanitize_textarea_field( is_scalar( $v ) ? (string) $v : '' ) . "\n";
			}
			$id = wp_insert_post( array( 'post_type' => 'pipwire_enquiry', 'post_status' => 'private', 'post_title' => $name, 'post_content' => $body ) );
			if ( ! $id ) {
				return new WP_Error( 'save', 'Your message was not saved. Please try again.', array( 'status' => 500 ) );
			}
			set_transient( $key, $n + 1, HOUR_IN_SECONDS );
			return array( 'ok' => true );
		},
	) );
} );

/* Demo content --------------------------------------------------------- */

function pipwire_seed() {
	$admin = get_users( array( 'role' => 'administrator', 'number' => 1 ) );
	wp_set_current_user( $admin ? $admin[0]->ID : 1 );
	$el = \Elementor\Plugin::$instance;

	update_option( 'elementor_experiment-container', 'active' );
	update_option( 'elementor_disable_color_schemes', 'yes' );
	update_option( 'elementor_disable_typography_schemes', 'yes' );
	update_option( 'elementor_onboarded', true );
	update_option( 'blogname', 'Pipwire' );
	update_option( 'blogdescription', 'Servers next door to your broker' );

	$kit = $el->kits_manager->get_active_kit();
	if ( ! $kit || ! $kit->get_id() ) {
		$kid = \Elementor\Core\Kits\Manager::create_default_kit();
		update_option( 'elementor_active_kit', $kid );
		$kit = $el->documents->get( $kid, false );
	}
	$kit->update_settings( json_decode( file_get_contents( PIPWIRE_DIR . 'templates/kit.json' ), true ) );

	foreach ( array( 'header', 'footer', 'home' ) as $part ) {
		$t    = json_decode( file_get_contents( PIPWIRE_DIR . "templates/$part.json" ), true );
		$opt  = 'pipwire_' . $part;
		$id   = (int) get_option( $opt );
		$page = 'home' === $part;
		if ( ! $id || ! get_post( $id ) ) {
			$id = wp_insert_post( array(
				'post_type'   => $page ? 'page' : 'elementor_library',
				'post_status' => 'publish',
				'post_title'  => $t['title'],
				'post_name'   => $page ? 'home' : 'pipwire-' . $part,
			) );
			update_option( $opt, $id );
		}
		update_post_meta( $id, '_elementor_edit_mode', 'builder' );
		update_post_meta( $id, '_elementor_template_type', $page ? 'wp-page' : 'container' );
		if ( $page ) {
			update_post_meta( $id, '_wp_page_template', 'elementor_canvas' );
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', $id );
		} else {
			wp_set_object_terms( $id, 'container', 'elementor_library_type' );
		}
		$doc = $el->documents->get( $id, false );
		$doc->save( array( 'elements' => $t['content'], 'settings' => $page ? array( 'template' => 'elementor_canvas' ) : array() ) );
	}
	$el->files_manager->clear_cache();
	// Write the CSS files now, so the first visitors never race to create them.
	$ids = array( $el->kits_manager->get_active_id() );
	foreach ( array( 'header', 'footer', 'home' ) as $part ) { $ids[] = (int) get_option( 'pipwire_' . $part ); }
	foreach ( $ids as $id ) { \Elementor\Core\Files\CSS\Post::create( $id )->update(); }
	global $wp_rewrite;
	$wp_rewrite->set_permalink_structure( '/%postname%/' );
	flush_rewrite_rules();
}

// Appearance-free setup: Tools > Pipwire demo re-imports the pages.
add_action( 'admin_menu', function () {
	add_management_page( 'Pipwire demo', 'Pipwire demo', 'manage_options', 'pipwire-demo', function () {
		if ( isset( $_POST['go'] ) && check_admin_referer( 'pipwire_demo' ) ) {
			pipwire_seed();
			echo '<div class="notice notice-success"><p>Demo pages imported.</p></div>';
		}
		echo '<div class="wrap"><h1>Pipwire demo</h1><p>Imports the home page, header, footer and global styles. Running it again resets those pages to the original design.</p><form method="post">';
		wp_nonce_field( 'pipwire_demo' );
		echo '<p><button class="button button-primary" name="go" value="1">Import demo pages</button></p></form></div>';
	} );
} );
