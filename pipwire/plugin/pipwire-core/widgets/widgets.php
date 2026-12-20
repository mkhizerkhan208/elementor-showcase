<?php
defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager as C;
use Elementor\Repeater;
use Elementor\Widget_Base;

function pipwire_widgets() {
	return array( 'Pip_Race', 'Pip_Ruler', 'Pip_Rack', 'Pip_Sessions', 'Pip_Sizer', 'Pip_Slip', 'Pip_Form' );
}

abstract class Pip_Base extends Widget_Base {
	public function get_categories() { return array( 'pipwire' ); }
	protected function is_dynamic_content(): bool { return false; }
	protected function open( $label ) { $this->start_controls_section( 'content', array( 'label' => $label ) ); }
	protected function text( $id, $label, $type = C::TEXT ) { $this->add_control( $id, array( 'label' => $label, 'type' => $type ) ); }
	protected function num( $id, $label, $def, $min = 0, $max = 100, $step = 1 ) {
		$this->add_control( $id, array( 'label' => $label, 'type' => C::SLIDER, 'range' => array( 'px' => compact( 'min', 'max', 'step' ) ), 'default' => array( 'unit' => 'px', 'size' => $def ) ) );
	}
	protected function repeat( $id, $label, $fields, $title ) {
		$r = new Repeater();
		foreach ( $fields as $k => $f ) { $r->add_control( $k, $f + array( 'type' => C::TEXT ) ); }
		$this->add_control( $id, array( 'label' => $label, 'type' => C::REPEATER, 'fields' => $r->get_controls(), 'title_field' => '{{{ ' . $title . ' }}}' ) );
	}
}

class Pip_Race extends Pip_Base {
	public function get_name() { return 'pip-race'; }
	public function get_title() { return 'Order race'; }
	public function get_icon() { return 'eicon-spinner'; }
	public static function places() {
		return array(
			'lagos' => array( 'Lagos', 6.52, 3.38 ), 'dubai' => array( 'Dubai', 25.2, 55.27 ), 'mumbai' => array( 'Mumbai', 19.08, 72.88 ),
			'capetown' => array( 'Cape Town', -33.92, 18.42 ), 'saopaulo' => array( 'São Paulo', -23.55, -46.63 ), 'lisbon' => array( 'Lisbon', 38.72, -9.14 ), 'toronto' => array( 'Toronto', 43.65, -79.38 ),
			'miami' => array( 'Miami', 25.76, -80.19 ), 'losangeles' => array( 'Los Angeles', 34.05, -118.24 ), 'sydney' => array( 'Sydney', -33.87, 151.21 ), 'manila' => array( 'Manila', 14.6, 120.98 ),
		);
	}
	public static function venues() {
		return array( 'newyork' => array( 'New York', 40.79, -74.06 ), 'london' => array( 'London', 51.51, -0.59 ), 'tokyo' => array( 'Tokyo', 35.68, 139.69 ) );
	}
	protected function register_controls() {
		$this->open( 'Race' );
		$names = function ( $l ) { return array_map( function ( $x ) { return $x[0]; }, $l ); };
		$this->add_control( 'city', array( 'label' => 'Starting city', 'type' => C::SELECT, 'options' => $names( self::places() ), 'default' => 'losangeles' ) );
		$this->add_control( 'venue', array( 'label' => 'Broker location', 'type' => C::SELECT, 'options' => $names( self::venues() ), 'default' => 'newyork' ) );
		$this->num( 'slow', 'Slow motion factor', 26, 5, 80 );
		$this->num( 'route', 'Cable detour factor', 1.5, 1, 3, .1 );
		$this->num( 'lastmile', 'Home connection delay (ms)', 8, 0, 60 );
		$this->num( 'ours', 'Our round trip (ms)', .8, .1, 10, .1 );
		$this->end_controls_section();
	}
	protected function picker( $name, $list, $value ) {
		echo '<select name="' . esc_attr( $name ) . '">';
		foreach ( $list as $k => $p ) { printf( '<option value="%s"%s>%s</option>', esc_attr( $k ), selected( $k, $value, false ), esc_html( $p[0] ) ); }
		echo '</select>';
	}
	protected function render() {
		$s    = $this->get_settings_for_display();
		$opts = array( 'places' => self::places(), 'venues' => self::venues() );
		foreach ( array( 'slow', 'route', 'lastmile', 'ours' ) as $k ) { $opts[ $k ] = (float) $s[ $k ]['size']; }
		echo '<div class="race" data-opts="' . esc_attr( wp_json_encode( $opts ) ) . '"><canvas class="race-gl" aria-hidden="true"></canvas>';
		echo '<span class="node n-you" aria-hidden="true">You</span><span class="node n-us" aria-hidden="true">Pipwire</span><span class="node n-broker" aria-hidden="true">Broker</span>';
		echo '<div class="ticket"><div class="tk-pick"><label>I trade from ';
		$this->picker( 'city', self::places(), $s['city'] );
		echo '</label><label>My broker is in ';
		$this->picker( 'venue', self::venues(), $s['venue'] );
		echo '</label></div><p class="tk-n"><b class="r-home">0</b><span>ms from home</span></p><p class="tk-n us"><b class="r-us">0</b><span>ms from our rack</span></p>';
		echo '<button type="button" class="again">Send it again</button><p class="tk-note" aria-live="polite"></p></div></div>';
	}
}

class Pip_Ruler extends Pip_Base {
	public function get_name() { return 'pip-ruler'; }
	public function get_title() { return 'Millisecond tape'; }
	public function get_icon() { return 'eicon-h-align-stretch'; }
	protected function register_controls() {
		$this->open( 'Tape' );
		$this->text( 'title', 'Title' );
		$this->add_control( 'max', array( 'label' => 'Length (ms)', 'type' => C::NUMBER, 'default' => 80 ) );
		$this->repeat( 'marks', 'Marks', array( 'ms' => array( 'label' => 'Position (ms)', 'type' => C::NUMBER, 'step' => .1 ), 'label' => array( 'label' => 'Label' ), 'note' => array( 'label' => 'Note', 'type' => C::TEXTAREA ) ), 'label' );
		$this->end_controls_section();
	}
	protected function render() {
		$s   = $this->get_settings_for_display();
		$max = max( 1, (float) $s['max'] );
		echo '<div class="ruler" data-max="' . esc_attr( $max ) . '" style="--max:' . esc_attr( $max ) . '"><div class="ruler-pin"><h2 class="ruler-t">' . esc_html( $s['title'] ) . '</h2><p class="ruler-now" aria-hidden="true"><b>0.0</b> ms</p><div class="ruler-track"><div class="ruler-bead" aria-hidden="true"></div><div class="ruler-nums" aria-hidden="true">';
		for ( $i = 0; $i <= $max; $i++ ) { echo '<i style="--at:' . (int) $i . '">' . (int) $i . '</i>'; }
		echo '</div>';
		foreach ( (array) $s['marks'] as $m ) {
			printf( '<div class="mark" style="--at:%s"><b>%s</b><p>%s</p></div>', esc_attr( (float) $m['ms'] ), esc_html( $m['label'] ), esc_html( $m['note'] ) );
		}
		echo '</div></div></div>';
	}
}

class Pip_Rack extends Pip_Base {
	public function get_name() { return 'pip-rack'; }
	public function get_title() { return 'Exploded server (3D)'; }
	public function get_icon() { return 'eicon-cube'; }
	protected function register_controls() {
		$this->open( 'Steps' );
		$this->repeat( 'steps', 'Steps', array(
			'part'  => array( 'label' => 'Highlight', 'type' => C::SELECT, 'options' => array( 'lid' => 'Closed server', 'cpu' => 'Processors', 'drives' => 'Drives', 'power' => 'Power supplies', 'nic' => 'Network card' ), 'default' => 'cpu' ),
			'title' => array( 'label' => 'Title' ),
			'text'  => array( 'label' => 'Text', 'type' => C::TEXTAREA ),
		), 'title' );
		$this->end_controls_section();
	}
	protected function render() {
		echo '<div class="rack"><div class="rack-stage"><canvas aria-hidden="true"></canvas></div><div class="rack-steps">';
		foreach ( (array) $this->get_settings_for_display( 'steps' ) as $i => $m ) {
			printf( '<div class="step" data-part="%1$s"><div><h%3$d>%2$s</h%3$d><p>%4$s</p></div></div>', esc_attr( $m['part'] ), esc_html( $m['title'] ), $i ? 3 : 2, esc_html( $m['text'] ) );
		}
		echo '</div></div>';
	}
}

class Pip_Sessions extends Pip_Base {
	public function get_name() { return 'pip-sessions'; }
	public function get_title() { return 'Market sessions, live'; }
	public function get_icon() { return 'eicon-clock-o'; }
	protected function register_controls() {
		$this->open( 'Racks' );
		$this->repeat( 'racks', 'Racks', array( 'city' => array( 'label' => 'Rack location' ), 'session' => array( 'label' => 'Session name' ), 'tz' => array( 'label' => 'Time zone', 'description' => 'For example Europe/London' ) ), 'city' );
		$this->end_controls_section();
	}
	protected function render() {
		echo '<div class="sessions"><div class="s-axis" aria-hidden="true"></div>';
		foreach ( (array) $this->get_settings_for_display( 'racks' ) as $m ) {
			printf( '<div class="s-row" data-tz="%s"><div class="s-name"><b>%s</b><span class="s-time"></span></div><div class="s-bar"><span class="s-lab">%s</span></div><span class="s-state"></span></div>', esc_attr( $m['tz'] ), esc_html( $m['city'] ), esc_html( $m['session'] ) );
		}
		echo '<div class="s-nowwrap" aria-hidden="true"><div class="s-now"><span></span></div></div></div>';
	}
}

class Pip_Sizer extends Pip_Base {
	public function get_name() { return 'pip-sizer'; }
	public function get_title() { return 'Plan sizer'; }
	public function get_icon() { return 'eicon-slider-push'; }
	protected function register_controls() {
		$this->open( 'Sizer' );
		$this->text( 'label', 'Question' );
		$this->add_control( 'value', array( 'label' => 'Starting value', 'type' => C::NUMBER, 'default' => 3 ) );
		$this->add_control( 'max', array( 'label' => 'Maximum', 'type' => C::NUMBER, 'default' => 20 ) );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		printf( '<label class="sizer"><span>%1$s</span><output>%2$d</output><input type="range" min="1" max="%3$d" value="%2$d"></label>', esc_html( $s['label'] ), (int) $s['value'], (int) $s['max'] );
	}
}

class Pip_Slip extends Pip_Base {
	public function get_name() { return 'pip-slip'; }
	public function get_title() { return 'Plan slip'; }
	public function get_icon() { return 'eicon-price-table'; }
	protected function register_controls() {
		$this->open( 'Plan' );
		$this->text( 'name', 'Name' );
		$this->add_control( 'tone', array( 'label' => 'Paper', 'type' => C::SELECT, 'options' => array( 'white' => 'White', 'yellow' => 'Yellow', 'blue' => 'Blue' ), 'default' => 'white' ) );
		$this->text( 'price', 'Monthly price (USD)' );
		$this->text( 'from', 'Terminals from', C::NUMBER );
		$this->text( 'to', 'Terminals to', C::NUMBER );
		$this->text( 'specs', 'Specs, one per line', C::TEXTAREA );
		$this->text( 'button', 'Button' );
		$this->text( 'link', 'Link', C::URL );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		printf( '<article class="slip t-%1$s" data-from="%2$d" data-to="%3$d" data-plan="%4$s"><header><h3>%4$s</h3><span>%2$d to %3$d terminals</span></header><p class="price"><sup>$</sup>%5$s<small>a month</small></p><ul>', esc_attr( $s['tone'] ), (int) $s['from'], (int) $s['to'], esc_attr( $s['name'] ), esc_html( $s['price'] ) );
		foreach ( array_filter( array_map( 'trim', explode( "\n", (string) $s['specs'] ) ) ) as $l ) { echo '<li>' . esc_html( $l ) . '</li>'; }
		printf( '</ul><a class="slip-b" href="%s">%s</a></article>', esc_url( $s['link']['url'] ?? '#' ), esc_html( $s['button'] ) );
	}
}

class Pip_Form extends Pip_Base {
	public function get_name() { return 'pip-form'; }
	public function get_title() { return 'Enquiry form'; }
	public function get_icon() { return 'eicon-form-horizontal'; }
	protected function register_controls() {
		$this->open( 'Form' );
		$this->text( 'button', 'Button' );
		$this->text( 'done', 'Success message', C::TEXTAREA );
		$this->end_controls_section();
	}
	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<form class="ask" novalidate data-done="<?php echo esc_attr( $s['done'] ); ?>">
			<label>Your name<input name="name" autocomplete="name" required></label>
			<label>Email<input name="email" type="email" autocomplete="email" required></label>
			<label>Broker and server name<input name="Broker" placeholder="For example: BrokerName-Live07"></label>
			<label>Plan<select name="Plan"><option>Not sure yet</option><option>Single</option><option>Desk</option><option>Floor</option></select></label>
			<label class="full">Anything we should know?<textarea name="Message" rows="3"></textarea></label>
			<input class="hp" name="company_site" tabindex="-1" autocomplete="off" aria-hidden="true">
			<button type="submit"><?php echo esc_html( $s['button'] ); ?></button>
			<p class="ask-msg" role="status"></p>
		</form>
		<?php
	}
}
