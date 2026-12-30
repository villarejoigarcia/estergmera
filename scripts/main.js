// content

let mobileClipObserver = null;

function loadMobileClip(video) {
	if (!video || video.dataset.loaded === 'true') return;

	const videoSrc = video.dataset.src;
	if (!videoSrc) return;

	video.dataset.loaded = 'true';
	video.src = videoSrc;
	video.load();
}

function playMobileClip(video) {
	if (!video) return;

	loadMobileClip(video);

	const playVideo = () => {
		video.muted = true;
		video.play().catch(() => { });
	};

	if (video.readyState >= 2) {
		playVideo();
		return;
	}

	video.addEventListener('canplay', playVideo, { once: true });
}

function setupMobileClipLazyLoad() {
	if (mobileClipObserver) {
		mobileClipObserver.disconnect();
		mobileClipObserver = null;
	}

	const videos = Array.from(document.querySelectorAll('#archive .thumbnail video[data-src]'));
	if (videos.length === 0) return;

	if (!('IntersectionObserver' in window)) {
		videos.forEach(loadMobileClip);
		return;
	}

	mobileClipObserver = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			if (!entry.isIntersecting) return;

			loadMobileClip(entry.target);
			mobileClipObserver.unobserve(entry.target);
		});
	}, {
		root: null,
		// rootMargin: '25% 0px 25% 0px',
		threshold: 0.01
	});

	videos.forEach(video => {
		mobileClipObserver.observe(video);
	});
}

$(document).ready(function () {

	if (!window.content || !window.content.projects) return;
	const c = window.content;

	// about

	const bioContainer = $('#bio');
	bioContainer.empty();

	const bio = $('<p>');
	bio.append(c.about.bio);
	bioContainer.append(bio);

	// contact 

	const contact = $('#not-social');
	contact.empty();

	const mailUrl = c.about.contact.mail;
	const phoneUrl = c.about.contact.phone;

	const mail = $('<a>')
		.attr('href', `mailto:${mailUrl}`)
		.text(mailUrl);

	contact.append(mail);

	const phone = $('<a>')
		.attr('href', `tel:${phoneUrl}`)
		.text(phoneUrl);

	contact.append(phone);

	// social

	const socialContainer = $('#social');
	socialContainer.empty();


	Object.entries(c.about.social).forEach(([key, item]) => {
		const link = $('<a>')
			.attr('href', item)
			.attr('target', '_blank')
			.text(key);

		socialContainer.append(link);
	});

	// slugs

	c.projects.forEach(project => {
		const title = project.fields?.title || '';
		const slug = title
			.toLowerCase()
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/[^\w\s-]/g, '')
			.trim()
			.replace(/\s+/g, '-');

		project.slug = slug;
	});

	// load

	function handleResponsive() {
		const isMobile = window.innerWidth <= 768;

		if (!isMobile && mobileClipObserver) {
			mobileClipObserver.disconnect();
			mobileClipObserver = null;
		}

		const $carousel = $('#archive');
		$carousel.empty();

		const press = $('#press .main');
		press.empty();

		const secondPress = $('#press .other');
		secondPress.empty();

		const thirdPress = $('#press .third');
		thirdPress.empty();

		if (isMobile) {

			// mobile

			c.projects.forEach((project, index) => {
				const categories = Array.isArray(project.fields.category)
					? project.fields.category
					: [project.fields.category || ''];

				const $slide = $('<a>')
					.addClass('thumbnail load')
					.attr('href', `#${project.slug}`)
					.attr('data-index', index)
					.attr('data-category', categories.join(',').toLowerCase());

				// Añadir clases de categoría
				categories.forEach(cat => {
					const categoryClass = cat.trim().toLowerCase().replace(/\s+/g, '-');
					$slide.addClass(categoryClass);
				});

				// Media
				if (project.media && project.media.length > 0) {
					const firstMedia = project.media[0];
					let $media;
					const hasImage = project.media.some(m => m.type === 'image');

					if (firstMedia.type === "image") {
						$media = $('<img>').attr('src', firstMedia.src);
						$slide.append($media);

						setTimeout(() => {
							$slide.removeClass('load');
						}, 500);

					} else if (firstMedia.type === "clip" && !hasImage) {

						const videoSrc = firstMedia.clip;

						const $video = $('<video>')
							.attr('data-src', videoSrc)
							.attr('preload', 'none')
							.attr('muted', true)
							.attr('loop', true)
							.attr('playsinline', true);

						$video.on('loadedmetadata', function () {
							this.currentTime = 0.1;
						});

						$slide.append($video);

						$video.on('canplay', () => {
							setTimeout(() => {
								$slide.removeClass('load');
							}, 500);
							setHeight();
						});
					} else if (firstMedia.type === "clip" && hasImage) {

						const videoSrc = firstMedia.clip;

						const $video = $('<video>')
							.attr('data-src', videoSrc)
							.attr('preload', 'none')
							.attr('muted', true)
							.attr('loop', true)
							.attr('playsinline', true);

						$video.on('loadedmetadata', function () {
							this.currentTime = 0.1;
						});

						$slide.append($video);

						$video.on('canplay', () => {
							setTimeout(() => {
								$slide.removeClass('load');
							}, 500);
							setHeight();
						});

						const firstImage = project.media.find(m => m.type === "image");

						if (firstImage) {
							const $media = $('<img>')
								.attr('src', firstImage.src);

							$slide.append($media);
						}
					}
				}

				// Info
				if (project.fields) {
					const $fieldsContainer = $('<div>').addClass('post-data');

					Object.entries(project.fields).forEach(([key, value]) => {
						if (Array.isArray(value)) {
							$fieldsContainer.append($('<span>').text(value.join('/')));
						} else {
							$fieldsContainer.append($('<span>').text(value));
						}
					});

					$slide.append($fieldsContainer);
				}

				$carousel.append($slide);
			});

			setupMobileClipLazyLoad();

			// press

			c.press.forEach(item => {
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				press.append(link);
			});

			c.secondPress.forEach(item => {
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				press.append(link);
			});

			c.thirdPress.forEach(item => {
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				press.append(link);
			});

			$('#press-button').text('+ View');

		} else {

			// desktop

			c.projects.forEach((project, index) => {

				const categories = project.fields.category;

				const $slide = $('<a>')
					.addClass('thumbnail')
					.attr('data-index', index)
					.attr('href', `#${project.slug}`)

				// Añadir clases de categoría
				categories.forEach(cat => {
					const categoryClass = cat.trim().toLowerCase().replace(/\s+/g, '-');
					$slide.addClass(categoryClass);
				});

				// Media
				if (project.media && project.media.length > 0) {

					const firstMedia = project.media[0];
					const secondMedia = project.media[1];
					let $media;
					const hasImage = project.media.some(m => m.type === 'image');

					function vimeoDuration() {
						if (secondMedia && secondMedia.type === "video") {

							const vimeoId = secondMedia.id;

							const $hiddenIframe = $('<iframe>')
								.attr('src', 'https://player.vimeo.com/video/' + vimeoId)
								.attr('style', 'display:none;')
								.attr('allow', 'autoplay; fullscreen');

							$('body').append($hiddenIframe);

							const player = new Vimeo.Player($hiddenIframe[0]);

							player.getDuration().then(function (duration) {

								var minutes = Math.floor(duration / 60);
								var seconds = String(duration % 60).padStart(2, '0');
								var formattedDuration = minutes + ':' + seconds;

								var imageCount = project.media.filter(function (m) {
									return m.type === "image";
								}).length;

								var imageText = imageCount > 0 ? '/' + imageCount : '';

								var finalText = formattedDuration + imageText;

								project.fields.duration = finalText;

								var $durationField = $('#list .list-item[data-index="' + index + '"]')
									.children()
									.last()
									.children();

								$durationField.text(finalText);

								$hiddenIframe.remove();
							});
						}
					}

					if (firstMedia.type === "image") {
						$media = $('<img>').attr('src', firstMedia.src);
						$slide.append($media);

						const imageCount = project.media.filter(m => m.type === "image").length;
						const text = imageCount.toString();
						project.fields.duration = text;

						const $durationField = $(`#list .list-item[data-index="${index}"]>*:last-child`);
						if ($durationField.length) $durationField.text(text);

						vimeoDuration();

					} else if (firstMedia.type === "clip" && !hasImage) {

						const videoSrc = firstMedia.clip;

						const $video = $('<video>')
							.attr('src', videoSrc)
							.prop('muted', true)
							.prop('loop', true)
							.prop('playsinline', true)
							.addClass('load');

						$slide.append($video);

						$video.on('canplay', () => {
							setTimeout(() => {
								$video.removeClass('load');
							}, 500);
							setHeight();
						});

						vimeoDuration();

					} else if (firstMedia.type === "clip" && hasImage) {

						const videoSrc = firstMedia.clip;

						const $video = $('<video>')
							.attr('src', videoSrc)
							.prop('muted', true)
							.prop('loop', true)
							.prop('playsinline', true)
							.addClass('load');

						$slide.append($video);

						$video.on('canplay', () => {
							setTimeout(() => {
								$video.removeClass('load');
							}, 500);
							setHeight();
						});

						const firstImage = project.media.find(m => m.type === "image");

						if (firstImage) {
							const $media = $('<img>')
								.attr('src', firstImage.src);

							$slide.append($media);
						}

						const imageCount = project.media.filter(m => m.type === "image").length;
						const text = imageCount.toString();
						project.fields.duration = text;

						const $durationField = $(`#list .list-item[data-index="${index}"]>*:last-child`);
						if ($durationField.length) $durationField.text(text);

						vimeoDuration();

					}

				}

				$carousel.append($slide);
			});

			// list

			const $list = $('#list');
			$list.empty();

			c.projects.forEach((project, index) => {
				const categories = project.fields.category;

				if (project.fields) {
					const $fields = $('<a>')
						.addClass('list-item load')
						.attr('href', `#${project.slug}`)
						.attr('data-index', index)

					categories.forEach(cat => {
						const categoryClass = cat.trim().toLowerCase().replace(/\s+/g, '-');
						$fields.addClass(categoryClass);
					});

					$fields.append($('<span>').addClass('index').text(`${index + 1}.`));

					Object.entries(project.fields).forEach(([key, value]) => {
						const div = $('<div>').addClass(key);
						if (Array.isArray(value)) {
							const span = $('<span>').text(value.join('/'));
							div.append(span);
						} else {
							const span = $('<span>').text(value);
							div.append(span);
						}
						$fields.append(div);
					});

					$list.append($fields);

					// setTimeout(() => {
					// 	$fields.removeClass('load');
					// }, 1000);
				}
			});

			const interval = setInterval(function () {

				const all = $('#list .list-item .duration span');

				let pending = false;

				all.each(function () {
					if ($(this).text().trim() === '') {
						pending = true;
						return false;
					}
				});

				if (pending) return;

				clearInterval(interval);
				$('.list-item').removeClass('load');

			}, 0);

			// press

			c.press.forEach(item => {
				const container = $('<div>').attr('data-hierarchy', item.hierarchy);
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				container.append(link);
				container.filter('[data-hierarchy="other"]').css('max-height', '0');
				press.append(container);
			});

			c.secondPress.forEach(item => {
				const container = $('<div>').attr('data-hierarchy', item.hierarchy);
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				container.append(link);
				container.filter('[data-hierarchy="other"]').css('max-height', '0');
				secondPress.append(container);
			});

			c.thirdPress.forEach(item => {
				const container = $('<div>').attr('data-hierarchy', item.hierarchy);
				const link = $('<a>')
					.attr('href', item.url)
					.attr('target', '_blank')
					.text(item.title);

				container.append(link);
				container.filter('[data-hierarchy="other"]').css('max-height', '0');
				thirdPress.append(container);
			});

		}
	}

	handleResponsive();

	let lastIsMobile = window.innerWidth <= 768;

	$(window).on('resize', function () {
		const isMobile = window.innerWidth <= 768;
		if (isMobile !== lastIsMobile) {
			handleResponsive();
			lastIsMobile = isMobile;
		}
	});

	// categories

	const container = $('#gallery-container');

	const filmButton = $('#film-button');
	const photoButton = $('#photo-button');

	const isMobile = window.innerWidth <= 768;

	filmButton.on('click', function () {

		const postPhoto = $('.photo');
		const postFilm = $('.film');
		const postMix = $('.thumbnail.film.photo');

		postMix.removeClass('switch');

		if (container.hasClass('single-view')) {
			history.pushState({}, '', window.location.pathname);

			container.children().addClass('hide');
			$('#single-index').addClass('hide');
			$('#loading').addClass('hide');
			setTimeout(() => {

				container.removeClass('single-view');
				container.empty();

				const archive = $('<div>').attr('id', 'archive').addClass('hide');
				container.append(archive);

				const list = $('<div>').attr('id', 'list').addClass('hide');
				container.append(list);
				handleResponsive();
				const postPhoto = $('.photo:not(.film.photo)');

				$('#single-index').empty();
				$('#loading').empty();

				setTimeout(() => {
					archive.removeClass();
					list.removeClass();
					$('.thumbnail.film.photo').removeClass('switch');
					postPhoto.addClass('filter');
					setHeight('film');

					firstItemCategory();

				}, 2000);

			}, 500);

		} else {

			if (!isMobile) {
				container.animate({ scrollTop: 0 }, 666);
			} else {
				$('html, body').animate({ scrollTop: 0 }, 666);
			}

			postPhoto.toggleClass('filter');
			postFilm.removeClass('filter');

		}

		$(this).toggleClass('active');
		$(this).siblings().removeClass('active');

		function firstItemCategory() {
			const archive = $('#archive');

			const $firstThumb = archive.find('.thumbnail.film').first();

			if ($firstThumb.length) {
				const firstIndex = $firstThumb.data('index');
				setActive(firstIndex);
			}
		}

		setTimeout(() => {
			firstItemCategory();
		}, 700);

		activeCategory = 'film';
		setHeight(activeCategory);

	});

	photoButton.on('click', function () {
		const postPhoto = $('.photo');
		const postFilm = $('.film');
		const postMix = $('.thumbnail.film.photo');
		const isSingleView = container.hasClass('single-view');

		postMix.toggleClass('switch');

		if (isSingleView) {

			history.pushState({}, '', window.location.pathname);

			container.children().addClass('hide');
			$('#single-index').addClass('hide');
			$('#loading').addClass('hide');
			setTimeout(() => {

				container.removeClass('single-view');
				container.empty();

				const archive = $('<div>').attr('id', 'archive').addClass('hide');
				container.append(archive);

				const list = $('<div>').attr('id', 'list').addClass('hide');
				container.append(list);
				handleResponsive();
				const postFilm = $('.film:not(.film.photo)');

				$('#single-index').empty();
				$('#loading').empty();

				setTimeout(() => {
					archive.removeClass();
					list.removeClass();
					$('.thumbnail.film.photo').addClass('switch');
					postFilm.addClass('filter');
					setHeight('photo');

					firstItemCategory();
				}, 2000);

			}, 500);

		} else {

			if (!isMobile) {
				container.animate({ scrollTop: 0 }, 666);
			} else {
				$('html, body').animate({ scrollTop: 0 }, 666);
			}
			postFilm.toggleClass('filter');
			postPhoto.removeClass('filter');

		}

		$(this).toggleClass('active');
		$(this).siblings().removeClass('active');

		function firstItemCategory() {
			const archive = $('#archive');

			const $firstThumb = archive.find('.thumbnail.photo').first();

			if ($firstThumb.length) {
				const firstIndex = $firstThumb.data('index');
				setActive(firstIndex);
			}
		}
		setTimeout(() => {
			firstItemCategory();
		}, 700);

		// switch
		if (isSingleView) {
			activeCategory = 'photo';
		} else if (postMix.hasClass('switch')) {
			activeCategory = 'photo';
		} else {
			activeCategory = 'film';
		}
		setHeight(activeCategory);

	});

});

// list

let lastMousePos = { x: 0, y: 0 };
let hoverTimer = null;
const stopThreshold = 1;
const stopDelay = 50;
let currentActiveIndex = null;

$(document).on('mousemove', function (e) {
	const dx = Math.abs(e.pageX - lastMousePos.x);
	const dy = Math.abs(e.pageY - lastMousePos.y);

	lastMousePos.x = e.pageX;
	lastMousePos.y = e.pageY;

	if (dx > stopThreshold || dy > stopThreshold) {
		clearTimeout(hoverTimer);
	}

	hoverTimer = setTimeout(() => {

		const $target = $(document.elementFromPoint(e.clientX, e.clientY))
			.closest('.list-item .title>*');

		if ($target.length) {
			const index = $target.parent().parent().data('index');
			if (index === currentActiveIndex) return;
			currentActiveIndex = index;
			setActive(index);
			centerSlide(index);
		}

	}, stopDelay);
});

const gallery = document.getElementById('gallery-container');
const list = document.getElementById('list');

list.addEventListener('wheel', (e) => {
	e.preventDefault();
	gallery.scrollBy({
		top: e.deltaY,
		behavior: 'auto'
	});
});

function checkActivePostOnScroll() {
	const isMobile = window.innerWidth <= 768;
	const $container = isMobile ? $(window) : $('#gallery-container');
	const containerScroll = $container.scrollTop();
	const containerHeight = isMobile ? window.innerHeight : $container.height();
	const scrollBottom = containerScroll + containerHeight;
	const scrollHeight = isMobile ? $(document).height() : $container[0].scrollHeight;

	const $allThumbnails = $('#archive .thumbnail');
	const $thumbnails = $allThumbnails.filter(function () {
		return $(this).outerHeight() > 0;
	});

	if ($thumbnails.length === 0) return;

	let activeIndex = null;

	const $first = $thumbnails.first();
	const $last = $thumbnails.last();

	if (containerScroll <= 0) {
		activeIndex = $first.data('index');
	} else if (scrollBottom >= scrollHeight - 1) {
		activeIndex = $last.data('index');
	} else {
		$thumbnails.each(function () {
			const $thumb = $(this);
			const thumbTop = isMobile ? $thumb.offset().top : $thumb.position().top;
			const thumbScroll = isMobile ? containerScroll : 0;

			if (thumbTop <= (containerHeight / 2) + thumbScroll) {
				activeIndex = $thumb.data('index');
			}
		});
	}

	if (activeIndex !== null) setActive(activeIndex);
}

$('#gallery-container').on('scroll', function () {
	if (window.innerWidth > 768) checkActivePostOnScroll();
});

$(window).on('scroll', function () {
	if (window.innerWidth <= 768) checkActivePostOnScroll();
});

let currentActiveVideo = null;

function setActive(index) {
	if (index === currentActiveVideo) return;
	currentActiveVideo = index;

	const items = $('.list-item, .post-data');
	const isMobile = window.innerWidth <= 768;

	if (!isMobile) {
		items.removeClass('active unactive');
		items.eq(index).addClass('active');
		items.not(items.eq(index)).addClass('unactive');
	}

	const posts = $('#archive .thumbnail');
	posts.removeClass('active unactive');

	const activePost = posts.filter(`[data-index="${index}"]`);
	activePost.addClass('active');
	posts.not(activePost).addClass('unactive');

	posts.each(function () {
		const video = $(this).find('video').get(0);
		if (video) {
			video.pause();
			if (video.dataset.loaded === 'true' && video.currentTime === 0) {
				video.currentTime = .1;
			}
		}
	});

	const activeVideo = activePost.find('video').get(0);
	if (activeVideo) {
		playMobileClip(activeVideo);
	}

}

function centerSlide(index) {
	var $container = $('#gallery-container');
	var $slide = $('#archive .thumbnail').filter(`[data-index="${index}"]`).first();

	if ($slide.length) {
		var containerScroll = $container.scrollTop();
		var containerHeight = $container.height();
		var slideTop = $slide.position().top + containerScroll;
		var slideHeight = $slide.outerHeight(true);
		var scrollTo = slideTop + slideHeight / 2 - containerHeight / 2;
		$container.stop().animate({ scrollTop: scrollTo }, 1000, 'easeOutQuad');
	}
}

// url

$(document).on('click', '.list-item, #archive .thumbnail a, #single-index a', function (e) {
	e.preventDefault();
	const slug = $(this).attr('href').substring(1);

	$('#single-index').removeClass('credits');
	history.pushState({ slug }, '', `#${slug}`);
	showProject(slug);
});

$(window).on('popstate', function () {
	const hash = window.location.hash;
	if (hash) {
		const slug = hash.substring(1);
		showProject(slug);
	} else {
		handleResponsive();
	}
});

$(document).ready(function () {
	const hash = window.location.hash;
	if (hash) {
		const slug = hash.substring(1);
		showProject(slug);
	}
});

// img sizes

// function setHeight() {
//   const thumbnails = document.querySelectorAll('.thumbnail');
//   const isMobile = window.innerWidth <= 768;

//   thumbnails.forEach(thumbnail => {
//     const child = thumbnail.querySelector('img, video');
//     if (!child) return;

//     const observer = new ResizeObserver(entries => {
//       for (const entry of entries) {
//         let height = entry.contentRect.height;

//         if (isMobile) {
//           const postData = thumbnail.querySelector('.post-data');
//           if (postData) {
//             height += postData.getBoundingClientRect().height;
//           }
//         }

//         thumbnail.style.height = `${height}px`;
//       }
//     });

//     observer.observe(child);
//   });
// }

let activeCategory = null;

function setHeight(category = activeCategory) {
	const thumbnails = document.querySelectorAll('.thumbnail');
	const isMobile = window.innerWidth <= 768;

	thumbnails.forEach(thumbnail => {

		let child = null;

		if (
			category &&
			thumbnail.classList.contains('film') &&
			thumbnail.classList.contains('photo')
		) {
			if (category === 'film') {
				child = thumbnail.querySelector('video');
			}
			if (category === 'photo') {
				child = thumbnail.querySelector('img');
			}
		}

		if (!child) {
			child = thumbnail.querySelector('img, video');
		}

		if (!child) return;

		if (thumbnail._observer) {
			thumbnail._observer.disconnect();
		}

		const observer = new ResizeObserver(entries => {
			for (const entry of entries) {
				let height = entry.contentRect.height;

				if (isMobile) {
					const postData = thumbnail.querySelector('.post-data');
					if (postData) {
						height += postData.getBoundingClientRect().height;
					}
				}

				thumbnail.style.height = `${height}px`;
			}
		});

		thumbnail._observer = observer;
		observer.observe(child);
	});
}

let resizeTimer = null;

$(window).on('resize', () => {
	clearTimeout(resizeTimer);
	resizeTimer = setTimeout(() => {
		setHeight(activeCategory);
	}, 500);
});

// single

function showProject(slug) {
	const project = window.content.projects.find(p => p.slug === slug);
	const container = $('#gallery-container');
	const transition = 1000;

	$('nav>*').removeClass('active');

	if (!project) return;

	container.children().addClass('hide');

	setTimeout(() => {
		container.empty();
	}, transition);

	container.addClass('single-view');

	const categories = Array.isArray(project.fields.category)
		? project.fields.category
		: [project.fields.category || ''];
	const projectCategories = categories.map(cat => cat.trim().toLowerCase());
	const category = projectCategories.includes(activeCategory) ? activeCategory : projectCategories[0];

	const $postContainer = $('<div>').attr('id', 'post').addClass('hide');

	// title

	const titleDiv = $('<div>').addClass('post-data');

	const titleText = project.fields?.title || '';
	const clientText = project.fields?.client || project.fields?.client_name || project.fields?.cliente || '';
	const categoriesText = Array.isArray(project.fields?.category)
		? project.fields.category.join('/')
		: (project.fields?.category || '');

	titleDiv.append($('<span>').addClass('project-title').text(titleText));
	if (clientText) titleDiv.append($('<span>').addClass('project-client').text(clientText));
	if (categoriesText) titleDiv.append($('<span>').addClass('project-category').text(categoriesText));

	$postContainer.append(titleDiv);


	// media
	const singleGallery = $('<div>').attr('id', 'single-gallery');

	if (project.media && project.media.length > 0) {

		project.media.forEach((m, i) => {

			if (m.type === 'image') {

				const $img = $('<img>')
					.attr('src', m.src)
					.attr('alt', project.fields.title)
					.addClass('post-image')
					.toggleClass('active', i === 0);
				singleGallery.append($img);

			} else if (m.type === "video") {

				const videoId = m.id;
				const vimeoUrl = `https://player.vimeo.com/video/${videoId}?autoplay=0&muted=1&loop=1&background=1`;
				const videoWrapper = $('<div>')
					.addClass('video-wrapper post-image')
					.toggleClass('active', i === 0);

				const $iframe = $('<iframe>')
					.attr('src', vimeoUrl)
					.attr('frameborder', '0')
					.attr('allow', 'autoplay; fullscreen; picture-in-picture')

				const controls = $(`
					<div class="video-controls">
					<p class="play-pause">Play</p>
					<p class="fullscreen-toggle">Full screen</p>
					<input type="range" class="timeline" min="0" max="100" value="0">
					</div>
				`);

				let hideTimeout;
				let controlsAutoHideEnabled = true;

				const clearControlsHideTimeout = () => {
					clearTimeout(hideTimeout);
				};

				const scheduleControlsHide = () => {
					clearControlsHideTimeout();
					hideTimeout = setTimeout(() => {
						if (controlsAutoHideEnabled) {
							controls.addClass('hidden');
						}
					}, transition * 2);
				};

				const showControls = () => {
					controls.removeClass('hidden');
					if (controlsAutoHideEnabled) {
						scheduleControlsHide();
					}
				};

				const setControlsAutoHide = (enabled) => {
					controlsAutoHideEnabled = enabled;
					if (!enabled) {
						clearControlsHideTimeout();
						controls.removeClass('hidden');
						return;
					}

					scheduleControlsHide();
				};

				videoWrapper.append(controls);

				const player = new Vimeo.Player($iframe[0]);

				player.on('loaded', function () {

					// ratio
					Promise.all([player.getVideoWidth(), player.getVideoHeight()])
						.then(([w, h]) => {
							const ratio = w / h;
							$iframe[0].style.aspectRatio = ratio;
							controls[0].style.aspectRatio = ratio;
						})

					setTimeout(() => {
						videoWrapper.on('mousemove touchstart', showControls);
						$iframe.on('mouseenter mousemove', showControls);
						showControls();

					}, transition * 2);

				});

				//play pause
				const togglePlayPause = () => {
					player.getPaused().then(paused => {
						if (paused) {
							player.play();
							player.setVolume(1);
							$playPause.text('Pause');
						} else {
							player.pause();
							player.setVolume(0);
							$playPause.text('Play');
						}
					});
				};

				const $playPause = controls.find('.play-pause');
				$playPause.on('click', togglePlayPause);

				$iframe.on('click', togglePlayPause);

				controls.on('click', function (e) {
					if (e.target === this) {
						togglePlayPause();
					}
				});

				// timeline
				const $timeline = controls.find('.timeline');

				player.on('timeupdate', (data) => {
					const progress = (data.seconds / data.duration) * 100;
					$timeline.val(progress);
				});

				$timeline.on('input', (e) => {
					const percent = e.target.value;
					player.getDuration().then(duration => {
						const newTime = (percent / 100) * duration;
						player.setCurrentTime(newTime);
					});
				});

				// fullscreen
				const $fullscreenToggle = controls.find('.fullscreen-toggle');
				const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
				const isMobileViewport = () => window.innerWidth <= 768;

				const updateFullscreenState = (isFullscreen = Boolean(fullscreenElement())) => {
					$fullscreenToggle.text(isFullscreen ? 'Exit' : 'Full screen');
					videoWrapper.toggleClass('fullscreen', isFullscreen);
					setControlsAutoHide(true);
					showControls();
				};

				$fullscreenToggle.on('click', () => {
					if (!fullscreenElement()) {
						if (isMobileViewport()) {
							player.requestFullscreen()
								.then(() => {
									updateFullscreenState(true);
								})
								.catch(() => {
									const requestFullscreen =
										videoWrapper[0].requestFullscreen ||
										videoWrapper[0].webkitRequestFullscreen ||
										videoWrapper[0].msRequestFullscreen;

									if (requestFullscreen) {
										requestFullscreen.call(videoWrapper[0]);
									}

									updateFullscreenState(Boolean(fullscreenElement()));
								});
							return;
						}

						const requestFullscreen =
							videoWrapper[0].requestFullscreen ||
							videoWrapper[0].webkitRequestFullscreen ||
							videoWrapper[0].msRequestFullscreen;

						if (requestFullscreen) {
							requestFullscreen.call(videoWrapper[0]);
						}

						updateFullscreenState(Boolean(fullscreenElement()));
					} else {
						if (isMobileViewport()) {
							player.exitFullscreen()
								.catch(() => {
									const exitFullscreen =
										document.exitFullscreen ||
										document.webkitExitFullscreen ||
										document.msExitFullscreen;

									if (exitFullscreen) {
										exitFullscreen.call(document);
									}
								})
								.finally(() => {
									updateFullscreenState(false);
								});
							return;
						}

						const exitFullscreen =
							document.exitFullscreen ||
							document.webkitExitFullscreen ||
							document.msExitFullscreen;

						if (exitFullscreen) {
							exitFullscreen.call(document);
						}

						updateFullscreenState(false);
					}
				});

				document.addEventListener('fullscreenchange', () => updateFullscreenState());
				document.addEventListener('webkitfullscreenchange', () => updateFullscreenState());
				player.on('fullscreenchange', ({ fullscreen }) => updateFullscreenState(fullscreen));

				videoWrapper.append($iframe);
				singleGallery.append(videoWrapper);

			}
		});
	}

	$postContainer.append(singleGallery);

	// loading
	const loading = $('#loading').text('Loading...');

	//post footer
	const postFooter = $('<div>').attr('id', 'post-footer');
	const postButtons = $('<div>').attr('id', 'post-buttons');

	setTimeout(() => {
		loading.removeClass('hide');
	}, transition);

	// preview
	const preview = $('<a>').attr('id', 'preview').text('Preview');

	if (project.media && project.media.length > 2) {
		postButtons.append(preview);
	}

	// credits button
	const creditsButton = $('<div>').attr('id', 'credits-button');
	const creditsButtonText = $('<a>').text('Credits');

	creditsButton.append(creditsButtonText);

	postButtons.append(creditsButton);

	postFooter.append(postButtons);

	// single thumbnails
	
	const thumbContainer = $('<div>').attr('id', 'thumbnails');

	if (project.media && project.media.length > 0) {

		project.media.forEach((m, i) => {

			const hasImage = project.media.some(m => m.type === 'image');
			const clipCount = project.media.filter(m => m.type === 'clip').length;

			if (m.type === "image") {
				const $thumb = $('<img>')
					.attr('src', m.src)
					.attr('alt', project.fields.title)
					.addClass('thumbnail-item')
					.toggleClass('active', i === 0);
				thumbContainer.append($thumb);
			} else if (m.type === "clip" && (hasImage || clipCount > 1)) {

				const videoSrc = m.clip;

				const $video = $('<video>')
					.attr('src', videoSrc)
					.attr('autoplay', true)
					.attr('muted', true)
					.attr('loop', true)
					.attr('playsinline', true);

				$video.on('loadedmetadata', function () {
					this.currentTime = 0.1;
				});

				const videoWrapper = $('<div>')
					.addClass('video-wrapper thumbnail-item')
					.toggleClass('active', i === 0);

				if (!hasImage) {
					videoWrapper.last().addClass('single');
				}

				videoWrapper.append($video);
				thumbContainer.append(videoWrapper);

				$video.on('canplay', function () {
					this.play().catch(() => { });
				});

			}
		});
	}

	// prev next
	const currentProjectIndex = window.content.projects.findIndex(p => p.slug === slug);
	const totalProjects = window.content.projects.length;

	const prevIndex = (currentProjectIndex - 1 + totalProjects) % totalProjects;
	const nextIndex = (currentProjectIndex + 1) % totalProjects;

	const prevProject = window.content.projects[prevIndex];
	const nextProject = window.content.projects[nextIndex];

	const prevNextContainer = $('<div>').attr('id', 'prev-next');

	const prevDiv = $('<div>')
		.attr('id', 'prev')
		.html(`<a href="#${prevProject.slug}">${prevProject.fields.title}</a>`);

	const nextDiv = $('<div>')
		.attr('id', 'next')
		.html(`<a href="#${nextProject.slug}">${nextProject.fields.title}</a>`);

	prevNextContainer.append(prevDiv);
	prevNextContainer.append(nextDiv);

	postFooter.append(prevNextContainer);

	postFooter.append(thumbContainer);

	// credits
	const creditsContainer = $('<div>').attr('id', 'credits');

	if (project.credits) {

		const entries = Object.entries(project.credits);

		entries.forEach(([key, value], index) => {
			creditsContainer.append($('<span>').text(value));
			if (index < entries.length - 1) {
				creditsContainer.append($('<span>').text(' / '));
			}
		});

		postFooter.append(creditsContainer);
	}

	const hasImage = project.media.some(m => m.type === 'image');
	const hasVideo = project.media.some(m => m.type === 'video');

	if (!hasImage && hasVideo) {
		creditsButton.addClass('film');
	}

	// preview
	preview.on('click', function () {

		const thumbHeight = thumbContainer[0].scrollHeight;

		document.documentElement.style.setProperty('--thumb-height', `${thumbHeight}px`);

		thumbContainer.toggleClass('active');
		preview.toggleClass('active');
	});

	$postContainer.append(postFooter);

	// single index
	const relatedProjects = window.content.projects.filter(p => {
		const categories = p.fields.category;

		return categories.some(cat => cat.trim().toLowerCase() === category.toLowerCase());
	});

	const singleIndex = $('#single-index');

	if (!singleIndex.children().length || singleIndex.data('category') !== category) {
		singleIndex.empty().data('category', category);
		relatedProjects.forEach(p => {
			const $item = $('<div>');
			const $link = $('<a>')
				.attr('href', `#${p.slug}`)
				.text(p.fields.title);
			$item.append($link);

			singleIndex.append($item);

			setTimeout(() => {
				singleIndex.removeClass('hide');
			}, transition);

		});
	}

	singleIndex.find('a').each(function () {
		const $link = $(this);
		if ($link.attr('href') === `#${slug}`) {
			$link.addClass('active');
		} else {
			$link.removeClass('active');
		}
	});

	const visibleLinks = $('#single-index a');
	const activeIndex = visibleLinks.toArray().findIndex(link => $(link).attr('href') === `#${slug}`);

	centerSingleIndexItem(activeIndex);

	// add content 
	setTimeout(() => {
		container.removeClass('hide');
		container.append($postContainer);

		const singleGallery = document.querySelector('#single-gallery');
		const items = Array.from(singleGallery.children);

		const thumbnailContainer = document.querySelector('#thumbnails');
		const thumbnails = thumbnailContainer ? Array.from(thumbnailContainer.children) : [];

		let activeIndex = 0;
		if (activeCategory === 'photo' || activeCategory === 'film') {
			const selector = activeCategory === 'photo' ? 'img' : '.video-wrapper';
			activeIndex = Math.max(0, items.findIndex(item => item.matches(selector)));
		}
		let isThrottled = false;
		let isTouchThrottled = false;

		function loopIndex(index) {
			const last = items.length - 1;
			if (index > last) return 0;
			if (index < 0) return last;
			return index;
		}

		function setActive(index) {
			items.forEach((item, i) => {
				item.classList.toggle('active', i === index);
			});

			thumbnails.forEach((thumb, i) => {
				thumb.classList.toggle('active', i === index);
			});
		}

		setActive(activeIndex);

		// scroll
		singleGallery.addEventListener('wheel', (e) => {
			e.preventDefault();
			if (isThrottled) return;

			if (e.deltaY > 0) {
				activeIndex = loopIndex(activeIndex + 1);
			} else {
				activeIndex = loopIndex(activeIndex - 1);
			}

			setActive(activeIndex);

			isThrottled = true;
			setTimeout(() => isThrottled = false, 300);
		}, { passive: false });

		// swipe
		let touchStartX = 0;

		singleGallery.addEventListener('touchstart', (e) => {
			touchStartX = e.touches[0].clientX;
		}, { passive: true });

		singleGallery.addEventListener('touchend', (e) => {
			const touchEndX = e.changedTouches[0].clientX;
			const delta = touchStartX - touchEndX;

			if (Math.abs(delta) < 30) return;

			if (delta > 0) {
				activeIndex = loopIndex(activeIndex + 1);
			} else {
				activeIndex = loopIndex(activeIndex - 1);
			}

			setActive(activeIndex);
		});

		// hover
		const isMobile = window.innerWidth <= 768;

		thumbnails.forEach((thumb, i) => {

			function activeThumb() {
				activeIndex = i;
				setActive(activeIndex);
			}

			if (!isMobile) {
				thumb.addEventListener('mouseenter', () => {
					activeThumb();
				});
			} else {
				thumb.addEventListener('click', () => {
					activeThumb();
				});
			}
		});

		// arrows
		document.addEventListener('keydown', (e) => {
			const nextKeys = ['ArrowDown', 'ArrowRight'];
			const prevKeys = ['ArrowUp', 'ArrowLeft'];

			if (nextKeys.includes(e.key)) {
				activeIndex = loopIndex(activeIndex + 1);
				setActive(activeIndex);
			}

			if (prevKeys.includes(e.key)) {
				activeIndex = loopIndex(activeIndex - 1);
				setActive(activeIndex);
			}
		});

		// click
		singleGallery.addEventListener('click', (e) => {

			if (e.target.closest('.video-controls')) {
				return;
			}

			const screenWidth = window.innerWidth;
			const clickX = e.clientX;

			const leftZone = screenWidth * 0.5;
			const rightZone = screenWidth * 0.5;

			if (clickX < leftZone) {
				activeIndex = loopIndex(activeIndex - 1);
				setActive(activeIndex);
			}
			else if (clickX > rightZone) {
				activeIndex = loopIndex(activeIndex + 1);
				setActive(activeIndex);
			}

		});

	}, transition * 2);

	setTimeout(() => {
		$postContainer.removeClass('hide');
		loading.addClass('hide');
	}, transition * 4);

	// functions
	function centerSingleIndexItem(index) {
		const $container = $('#single-index');
		const itemHeight = $container.children().first().outerHeight(true);

		const offset = -index * itemHeight;

		$container.css('transform', `translateY(${offset}px)`);
	}

	// thumbnails
	$('#thumbnails .thumbnail-item').on('mouseenter', function (e) {

		const index = $(this).index();

		$('#thumbnails .thumbnail-item').removeClass('active');
		$(this).addClass('active');

		$('#post .post-image').removeClass('active');
		$('#post .post-image').eq(index).addClass('active');
	});

	// credits
	creditsButton.find('a').on('click', function () {

		creditsButton.toggleClass('active');
		const creditsHeight = creditsContainer[0].scrollHeight;

		singleGallery.toggleClass('credits');
		singleIndex.toggleClass('credits');

		creditsContainer.toggleClass('active');

		document.documentElement.style.setProperty('--credits-height', `${creditsHeight}px`);
	});

	$(window).on('scroll', function () {
		const scrollTop = $(window).scrollTop();
		const windowHeight = $(window).height();
		const docHeight = $(document).height();
		const atBottom = (scrollTop + windowHeight) >= (docHeight - 2);

		if (!atBottom) {
			if (creditsContainer.hasClass('active')) {
				creditsButton.trigger('click');
			}
		}
	});
};

$(document).on('click', '#thumbnails .thumbnail-item', function () {
	const $thumbnails = $('#thumbnails .thumbnail-item');
	const index = $thumbnails.index(this);

	$thumbnails.removeClass('active');
	$(this).addClass('active');

	$('#post .post-image').removeClass('active');
	$('#post .post-image').eq(index).addClass('active');
});

$(document).ready(function () {

	// about

	const aboutButton = $('#about-button');
	const filterButtons = $('nav*>:not(:last-child)');
	const about = $('#about');

	aboutButton.on('click', function (e) {
		e.stopPropagation();
		about.toggleClass('active');
		aboutButton.toggleClass('active');

		setTimeout(() => {

			press.children().removeClass('active');
			pressButton.removeClass('active');
			pressButton.text(originalText);
			pressContainer.css('transform', '');
			press.children().css('max-height', '');

		}, 1000 / 2);
	});

	about.on('click', function (e) {
		if (e.target === this) {
			about.removeClass('active');
			aboutButton.removeClass('active');

			setTimeout(() => {

				press.children().removeClass('active');
				pressButton.removeClass('active');
				pressButton.text(originalText);
				pressContainer.css('transform', '');
				press.children().css('max-height', '');

			}, 1000 / 2);
		}
	});

	filterButtons.on('click', function (e) {
		about.removeClass('active');
		aboutButton.removeClass('active');

		setTimeout(() => {

			press.children().removeClass('active');
			pressButton.removeClass('active');
			pressButton.text(originalText);
			pressContainer.css('transform', '');
			press.children().css('max-height', '');

		}, 1000 / 2);
	});

	// press

	const pressButton = $('#press-button');
	const press = $('.content');
	const pressContainer = $('#press');
	const originalText = pressButton.text();

	const isMobile = window.innerWidth <= 768;

	pressButton.on('click', function () {
		pressButton.toggleClass('active');

		if (isMobile) {
			press.children().each(function () {
			const child = this;

			if (pressButton.hasClass('active')) {
				const childHeight = child.scrollHeight;
				$(child).css('max-height', childHeight + 'px');
				$(child).addClass('active');
			} else {
				$(child).css('max-height', '');
				$(child).removeClass('active');
			}
		});
		}

		const pressItems = press.find('[data-hierarchy="other"], [data-hierarchy="other active"]');

		// Si está abierto → mover hacia arriba
		if (pressButton.hasClass('active')) {
			if (!isMobile) {
				pressItems.attr('data-hierarchy', 'other active');
				pressItems.each(function () {
					const h = this.scrollHeight;
					$(this).css('max-height', h + 'px');
				});
			}
			pressButton.text('- View less');
		}
		// Si está cerrado → reset
		else {
			if (!isMobile) {
				pressItems.attr('data-hierarchy', 'other');
				pressItems.css('max-height', '0px');
			}
			pressButton.text(originalText);
		}
	});

});

// status

function activateFirstThumbnail() {
	const $firstThumb = $('#archive .thumbnail').first();

	if ($firstThumb.length) {
		const firstIndex = $firstThumb.data('index');
		setActive(firstIndex);
		return firstIndex;
	}

	return null;
}

$(document).ready(function () {
	activateFirstThumbnail();
});

// cursor

$(document).on('mousemove', '#single-gallery', function (e) {
	const offset = $(this).offset();
	const x = e.pageX - offset.left;
	const half = $(this).outerWidth() / 2;

	if (x < half) {
		$(this).css('cursor', 'w-resize');
	} else {
		$(this).css('cursor', 'e-resize');
	}
});

$(document).on('mouseleave', '#single-gallery', function () {
	$(this).css('cursor', '');
});

// cerrar credits si le das a cualquier parte de la pantalla (eso deshabilita durante un click el prev/next del index)
// cambiar el estado del first-child cuando se filtre por categoria