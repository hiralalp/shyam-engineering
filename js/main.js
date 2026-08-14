(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW({
        boxClass: 'wow',
        animateClass: 'animated',
        offset: 90,
        mobile: true,
        live: true
    }).init();


    // Keep navigation available and add elevation once content starts scrolling.
    var updateStickyNavbar = function () {
        $('.sticky-top')
            .toggleClass('shadow-sm', $(window).scrollTop() > 80)
            .css('top', '0px');
    };
    $(window).on('scroll', updateStickyNavbar);
    updateStickyNavbar();

    // Highlight the matching item in product and material catalogue sidebars.
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    $('.sidebar > a').each(function () {
        var linkPage = ($(this).attr('href') || '').split('/').pop();
        if (linkPage === currentPage) {
            $(this).attr('aria-current', 'page').find('.custom-btn').addClass('is-current');
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Portfolio isotope and filter
    var portfolioIsotope = $('.portfolio-container').isotope({
        itemSelector: '.portfolio-item',
        layoutMode: 'fitRows'
    });
    $('#portfolio-flters li').on('click', function () {
        $("#portfolio-flters li").removeClass('active');
        $(this).addClass('active');

        portfolioIsotope.isotope({filter: $(this).data('filter')});
    });


    // Cross-device video playback: force inline muted state, resume on
    // visibility/gesture, and pause offscreen tiles to save bandwidth
    var allVideos = Array.prototype.slice.call(document.querySelectorAll('.hs-hero-video video, .hs-work-tile video'));
    var tryPlay = function (v) {
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        var p = v.play();
        if (p && p.catch) { p.catch(function () {}); }
    };
    var resumeVisible = function () {
        allVideos.forEach(function (v) {
            var r = v.getBoundingClientRect();
            var inView = r.bottom > 0 && r.top < window.innerHeight;
            if (inView && v.paused) { tryPlay(v); }
        });
    };

    allVideos.forEach(tryPlay);

    // Retry once media can play (covers slow networks and metadata-only preload)
    allVideos.forEach(function (v) {
        v.addEventListener('canplay', function () {
            var r = v.getBoundingClientRect();
            if (v.paused && r.bottom > 0 && r.top < window.innerHeight) { tryPlay(v); }
        });
    });

    // Retry when the tab becomes visible again (browsers suspend hidden media)
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) { resumeVisible(); }
    });

    // Retry on user interaction until every video has started once
    // (covers iOS Low Power Mode / strict autoplay policies)
    var started = new WeakSet();
    allVideos.forEach(function (v) {
        v.addEventListener('playing', function () { started.add(v); });
    });
    var gestureResume = function () {
        resumeVisible();
        if (allVideos.every(function (v) { return started.has(v); })) {
            ['touchstart', 'click', 'scroll'].forEach(function (evt) {
                window.removeEventListener(evt, gestureResume);
            });
        }
    };
    ['touchstart', 'click', 'scroll'].forEach(function (evt) {
        window.addEventListener(evt, gestureResume, { passive: true });
    });

    // Works showcase: play tiles only while visible
    var workVideos = document.querySelectorAll('.hs-work-tile video');
    if (workVideos.length && 'IntersectionObserver' in window) {
        var workObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { tryPlay(entry.target); }
                else { entry.target.pause(); }
            });
        }, { threshold: 0.25 });
        workVideos.forEach(function (v) { workObserver.observe(v); });
    }


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        items: 1,
        dots: false,
        loop: true,
        nav: true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });


    // Homepage testimonials carousel
    $(".hs-testimonial-carousel").owlCarousel({
        autoplay: true,
        autoplayHoverPause: true,
        smartSpeed: 800,
        margin: 24,
        dots: true,
        loop: true,
        nav: false,
        responsive: {
            0:   { items: 1 },
            768: { items: 2 },
            992: { items: 3 }
        }
    });

    
})(jQuery);

// Brand Slider
