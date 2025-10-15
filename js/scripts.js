$(document).ready(function() {

	var theWin    = $(window),
		curWh     = theWin.height(),
		curWw     = theWin.width(),
		$body     = $('body'),
		$header   = $('header#main-header');

	//
	$('.recent-news-nav > a[data-news-position]').click(function() {
		var newsPosition = $(this).data('news-position'),
			$recentNews  = $('#recent-news');

		$('.recent-news-nav > a[data-news-position]').removeClass('active-news');
		$(this).addClass('active-news');
		$recentNews.attr('data-active',newsPosition).children('.single-recent-news').removeClass('active-news');
		$recentNews.children('.single-recent-news[data-news-position="' + newsPosition + '"]').addClass('active-news');

		return false;

	});

	$('[direction]').click(function() {
		var dir = $(this).attr('direction');
		$('body').scrollTo(dir, 600);
		return false;
	});

	theWin.scroll(function() {
		var scrollPos = $(this).scrollTop();

		if (scrollPos > 0) {
			$header.addClass('sticky');
		} else {
			$header.removeClass('sticky');
		}

		$('.hero_bg').css({'-webkit-transform':'translate3d(0,'+(scrollPos/2)+'px,0)','-moz-transform':'translate3d(0,'+(scrollPos/2)+'px,0)','transform':'translate3d(0,'+(scrollPos/2)+'px,0)'});

		$('.section').each(function() {
			var sectionPos = $(this).offset().top,
				posRemain  = sectionPos - scrollPos,
				menuAnchor = '#' + $(this).children('.anchor_direction').attr('id');

			if (!$(this).hasClass('hero')) {posRemain = posRemain - 114;}

			$(this).attr('data-sectopnpos',sectionPos).attr('data-posremain',posRemain);

			if (posRemain < 70 && posRemain > -70 ) {
				$('#main-navigation li').removeClass('current-section');
				$('#main-navigation li a[direction="' + menuAnchor + '"]').parent().addClass('current-section');
			}

			if($(window).scrollTop() + $(window).height() == $(document).height()) {
				$('#main-navigation li').removeClass('current-section');
				$('#main-navigation li:last-child').addClass('current-section');
			}

		});

	});

	$('#main-navigation a').click(function() {
		$('#hamburger-control').removeAttr('checked');
	});
	
});