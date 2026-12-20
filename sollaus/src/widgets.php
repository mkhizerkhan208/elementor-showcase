<?php
defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager as C;
use Elementor\Repeater;
use Elementor\Widget_Base;

function sollaus_widgets() {
	return array( 'Sol_Sky', 'Sol_Dial', 'Sol_Expose', 'Sol_Days', 'Sol_Stay' );
}

abstract class Sol_Base extends Widget_Base {
	public function get_categories() { return array( 'sollaus' ); }
	protected function is_dynamic_content(): bool { return false; }
	protected function open( $label ) { $this->start_controls_section( 'content', array( 'label' => $label ) ); }
	protected function text( $id, $label, $type = C::TEXT ) { $this->add_control( $id, array( 'label' => $label, 'type' => $type ) ); }
	protected function repeat( $id, $label, $fields, $title ) {
		$r = new Repeater();
		foreach ( $fields as $k => $f ) { $r->add_control( $k, $f + array( 'type' => C::TEXT ) ); }
		$this->add_control( $id, array( 'label' => $label, 'type' => C::REPEATER, 'fields' => $r->get_controls(), 'title_field' => '{{{ ' . $title . ' }}}' ) );
	}
}

class Sol_Sky extends Sol_Base {
	public function get_name() { return 'sol-sky'; }
	public function get_title() { return 'Polar night sky (3D)'; }
	public function get_icon() { return 'eicon-globe'; }
	protected function register_controls() {
		$this->open( 'Sky' );
		$this->text( 'lat', 'Place, shown under the clock' );
		$this->add_control( 'kp', array( 'label' => 'Aurora strength', 'type' => C::SLIDER, 'range' => array( 'px' => array( 'min' => 0, 'max' => 9 ) ), 'default' => array( 'unit' => 'px', 'size' => 4 ), 'description' => 'Give a section the CSS class "hour t-2230" to place it at 22:30.' ) );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		printf( '<div class="sky" data-kp="%s" aria-hidden="true"><canvas></canvas><div class="clock"><b>15:00</b><span>%s</span></div></div>', esc_attr( (float) $s['kp']['size'] ), esc_html( $s['lat'] ) );
	}
}

class Sol_Dial extends Sol_Base {
	public function get_name() { return 'sol-dial'; }
	public function get_title() { return 'Aurora dial'; }
	public function get_icon() { return 'eicon-slider-push'; }
	protected function register_controls() {
		$this->open( 'Dial' );
		$this->text( 'label', 'Label' );
		$this->add_control( 'value', array( 'label' => 'Starting value', 'type' => C::NUMBER, 'min' => 0, 'max' => 9, 'default' => 4 ) );
		$this->repeat( 'notes', 'Notes', array( 'from' => array( 'label' => 'From strength', 'type' => C::NUMBER ), 'text' => array( 'label' => 'Note' ) ), 'text' );
		$this->end_controls_section();
	}
	protected function render() {
		$s     = $this->get_settings_for_display();
		$notes = array_map( function ( $n ) { return array( (float) $n['from'], (string) $n['text'] ); }, (array) $s['notes'] );
		printf( '<div class="dial" data-notes="%s"><label><span>%s</span><input type="range" min="0" max="9" step="0.1" value="%s"></label><output>%3$s</output><p aria-live="polite"></p></div>', esc_attr( wp_json_encode( $notes ) ), esc_html( $s['label'] ), esc_attr( (float) $s['value'] ) );
	}
}

class Sol_Expose extends Sol_Base {
	public function get_name() { return 'sol-expose'; }
	public function get_title() { return 'Star trails'; }
	public function get_icon() { return 'eicon-camera'; }
	protected function register_controls() {
		$this->open( 'Shutter' );
		$this->text( 'button', 'Button' );
		$this->text( 'done', 'While held' );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		printf( '<button type="button" class="shutter" data-held="%s"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56"/><circle class="arc" cx="60" cy="60" r="56" pathLength="100"/></svg><span>%s</span></button>', esc_attr( $s['done'] ), esc_html( $s['button'] ) );
	}
}

class Sol_Days extends Sol_Base {
	public function get_name() { return 'sol-days'; }
	public function get_title() { return 'Day plan'; }
	public function get_icon() { return 'eicon-time-line'; }
	protected function register_controls() {
		$this->open( 'Day' );
		$this->repeat( 'rows', 'Rows', array( 'time' => array( 'label' => 'Time' ), 'title' => array( 'label' => 'Title' ), 'text' => array( 'label' => 'Text', 'type' => C::TEXTAREA ) ), 'title' );
		$this->end_controls_section();
	}
	protected function render() {
		echo '<ol class="plan">';
		foreach ( (array) $this->get_settings_for_display( 'rows' ) as $r ) {
			printf( '<li><time>%s</time><h3>%s</h3><p>%s</p></li>', esc_html( $r['time'] ), esc_html( $r['title'] ), esc_html( $r['text'] ) );
		}
		echo '</ol>';
	}
}

class Sol_Stay extends Sol_Base {
	public function get_name() { return 'sol-stay'; }
	public function get_title() { return 'Night picker and request form'; }
	public function get_icon() { return 'eicon-calendar'; }
	protected function register_controls() {
		$this->open( 'Season' );
		$this->text( 'from', 'First night (YYYY-MM-DD)' );
		$this->text( 'to', 'Last night (YYYY-MM-DD)' );
		$this->add_control( 'min', array( 'label' => 'Shortest stay (nights)', 'type' => C::NUMBER, 'default' => 2 ) );
		$this->text( 'button', 'Button' );
		$this->text( 'done', 'Success message', C::TEXTAREA );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<form class="stay" novalidate data-from="<?php echo esc_attr( $s['from'] ); ?>" data-to="<?php echo esc_attr( $s['to'] ); ?>" data-min="<?php echo (int) $s['min']; ?>" data-done="<?php echo esc_attr( $s['done'] ); ?>">
			<fieldset><legend>Pick your first and last night</legend><div class="moons"></div></fieldset>
			<p class="picked" aria-live="polite">Each dot shows that night's moon. Darker moon, brighter stars.</p>
			<div class="row"><label>Your name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>
			<input type="hidden" name="Nights">
			<input class="hp" name="company_site" tabindex="-1" autocomplete="off" aria-hidden="true">
			<button type="submit"><?php echo esc_html( $s['button'] ); ?></button>
			<p class="ask-msg" role="status"></p>
		</form>
		<?php
	}
}
