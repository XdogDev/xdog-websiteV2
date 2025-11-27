// 从 index.html 抽离的页面专用脚本
// 依赖：jQuery、GSAP（可选，用于停止滚动补间）、AOS（图片加载时的 data-aos 属性）

(function ($, window, document) {
  'use strict';

  // 复制地址按钮逻辑
  $(document).ready(function () {
    $('.copy-address-btn').on('click', function (e) {
      e.preventDefault();

      var address = $(this).data('address');
      var button = $(this);
      var notification = $(this).closest('.mt-40').find('.copy-notification');

      // 放大缩小点击反馈
      button.css({
        transform: 'scale(1.1)',
        transition: 'transform 0.15s ease-out'
      });
      setTimeout(function () {
        button.css({
          transform: 'scale(1)',
          transition: 'transform 0.15s ease-in'
        });
      }, 150);

      // 现代剪贴板 API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(function () {
          notification.fadeIn(300);
          setTimeout(function () { notification.fadeOut(300); }, 3000);
        }).catch(function (err) {
          console.error('复制失败:', err);
          alert('复制失败,请手动复制');
        });
      } else {
        // 回退方案
        var textarea = document.createElement('textarea');
        textarea.value = address;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          notification.fadeIn(300);
          setTimeout(function () { notification.fadeOut(300); }, 3000);
        } catch (err) {
          console.error('复制失败:', err);
          alert('复制失败，请手动复制');
        }
        document.body.removeChild(textarea);
      }
    });

    // 平滑锚点滚动
    $('.smooth-scroll').on('click', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var target = $(this).attr('href');
      if (!target || target === '#') return;
      var $target = $(target);
      if (!$target.length) return;
      var targetOffset = Math.max($target.offset().top - 100, 0);
      $('html, body').stop(true, true);
      if (window.gsap) {
        try {
          gsap.killTweensOf(window);
          gsap.killTweensOf(document.documentElement);
          gsap.killTweensOf(document.body);
        } catch (_) {}
      }
      $('html, body').animate({ scrollTop: targetOffset }, 180, 'swing');
      return false;
    });

    // 回到顶部按钮逻辑
    var isScrolling = false;
    $('.scroll-to-top-btn').on('click', function (e) {
      e.preventDefault();
      if (isScrolling) return;
      isScrolling = true;
      var animationTriggered = false;
      $('html, body').animate({ scrollTop: 0 }, 100, function () {
        if (animationTriggered) return;
        animationTriggered = true;
        setTimeout(function () {
          var btnWrapper = $('.copy-address-btn').closest('.btn-wrapper');
          function pulseAnimation(times) {
            if (times <= 0) {
              btnWrapper.css({ transform: '', transition: '' });
              isScrolling = false;
              return;
            }
            btnWrapper.css({ transform: 'scale(1.1)', transition: 'transform 0.25s ease-out' });
            setTimeout(function () {
              btnWrapper.css({ transform: 'scale(1)', transition: 'transform 0.25s ease-in' });
              setTimeout(function () { pulseAnimation(times - 1); }, 250);
            }, 250);
          }
          pulseAnimation(3);
        }, 500);
      });
    });
  });

  // 动态加载媒体图片
  document.addEventListener('DOMContentLoaded', function () {
    var mediaImages = [
      'xdog1.jpg',
      'xdog2.jpg',
      'xdog3.jpg',
      'xdog4.jpg'
    ];
    var mediaGallery = document.getElementById('media-gallery');
    if (mediaGallery) {
      mediaImages.forEach(function (imageName, index) {
        var col = document.createElement('div');
        col.className = 'col-12 col-sm-6 col-lg-3 mb-4';
        col.setAttribute('data-aos', 'fade-up');
        col.setAttribute('data-aos-duration', '800');
        col.setAttribute('data-aos-delay', (index * 100).toString());
        var imageWrapper = document.createElement('div');
        imageWrapper.className = 'media-image-card';
        imageWrapper.style.cssText = 'border-radius: 12px; overflow: hidden; cursor: pointer; transition: transform 0.3s ease; box-shadow: 0 4px 20px rgba(0, 194, 136, 0.1);';
        imageWrapper.onmouseover = function () { this.style.transform = 'translateY(-8px) scale(1.02)'; };
        imageWrapper.onmouseout = function () { this.style.transform = 'translateY(0) scale(1)'; };
        var img = document.createElement('img');
        img.src = 'assets/images/medias/' + imageName;
        img.alt = 'XDOG Media ' + (index + 1);
        img.style.cssText = 'width: 100%; height: auto; display: block; object-fit: cover;';
        img.loading = 'lazy';
        imageWrapper.appendChild(img);
        col.appendChild(imageWrapper);
        mediaGallery.appendChild(col);
      });
    }
  });

  // XDOG 爆拉 K线动画
      // 跨链桥步骤切换功能
      $('.bridge-step-item').on('click', function () {
        var step = $(this).data('step');
        var $image = $('#bridge-guide-image');
      
        // 移除所有步骤的激活状态
        $('.bridge-step-item').removeClass('offer__content-single-active');
        // 添加当前步骤的激活状态
        $(this).addClass('offer__content-single-active');
      
        // 淡出效果
        $image.css('opacity', '0');
      
        // 切换图片
        setTimeout(function() {
          $image.attr('src', 'assets/images/bridge/' + step + '.png');
          // 淡入效果
          $image.css('opacity', '1');
        }, 300);
      });

  $(document).ready(function () {
    var $overlay = $('#kline-overlay');
    var $modal = $overlay.find('.kline-modal');
    var $close = $overlay.find('.kline-close');
    var chart = null;
    var timer = null;

    function generatePumpData(count) {
      var data = [];
      var ts = Date.now() - count * 60000;
      var price = 1.0;
      for (var i = 0; i < count; i++) {
        var phase = i / count;
        var drift;
        if (phase < 0.65) {
          // 前期：明显波动,有涨有跌
          drift = (Math.random() - 0.52) * 0.045 + 0.008;
        } else if (phase < 0.85) {
          // 中期：加速向上,波动减少
          drift = (Math.random() - 0.42) * 0.035 + 0.018;
        } else {
          // 后期：明显加速,准备爆拉
          drift = (Math.random() - 0.35) * 0.025 + 0.032;
        }
        var open = price;
        var close = Math.max(0.1, open * (1 + drift));
        var high = Math.max(open, close) * (1 + 0.015 + Math.random() * 0.025);
        var low = Math.min(open, close) * (1 - 0.015 - Math.random() * 0.025);
        data.push({ x: new Date(ts + i * 60000), y: [open, high, low, close] });
        price = close;
      }
      // 终局"冲天"阶段：分8步爆拉到1000,更有层次
      var last = data[data.length - 1];
      var targetFinal = 1000;
      var currentPrice = last.y[3];
      var pumpSteps = 8; // 分8步拉到1000
      var multiplier = Math.pow(targetFinal / currentPrice, 1 / pumpSteps);
      for (var s = 0; s < pumpSteps; s++) {
        var pumpOpen = currentPrice;
        var pumpClose = pumpOpen * multiplier;
        var pumpHigh = pumpClose * (1 + 0.02 + Math.random() * 0.015);
        var pumpLow = pumpOpen * (1 - 0.003 - Math.random() * 0.003);
        data.push({ x: new Date(ts + (count + s) * 60000), y: [pumpOpen, pumpHigh, pumpLow, pumpClose] });
        currentPrice = pumpClose;
      }
      return data;
    }

    function openOverlayAndAnimate() {
      if (!$overlay.length || typeof ApexCharts === 'undefined') {
        alert('图表组件未加载，请稍后重试');
        return;
      }
      $overlay.addClass('active');

      var allData = generatePumpData(120);
      var shown = allData.slice(0, 15);
      var options = {
        series: [{ data: shown }],
        chart: {
          type: 'candlestick',
          height: '100%',
          animations: {
            enabled: true,
            easing: 'linear',
            speed: 500,
            dynamicAnimation: { speed: 180 }
          },
          toolbar: { show: false },
          background: 'transparent',
        },
        plotOptions: {
          candlestick: {
            colors: { upward: '#00c288', downward: '#fd8e01' },
            wick: { useFillColor: true }
          }
        },
        xaxis: { type: 'datetime', labels: { style: { colors: '#ddd' } } },
        yaxis: { labels: { style: { colors: '#ddd' }, formatter: function(val) { return val.toFixed(6); } } },
        grid: { borderColor: 'rgba(255,255,255,0.08)' },
        theme: { mode: 'dark' },
      };

      var el = document.querySelector('#kline-chart');
      if (chart) { try { chart.destroy(); } catch (_) {} }
      chart = new ApexCharts(el, options);
      chart.render();

      var idx = shown.length;
      function step() {
        if (idx >= allData.length) {
          clearInterval(timer); timer = null;
          // 完成后给个光晕动画
          $modal.addClass('pump-glow');
          setTimeout(function(){ $modal.removeClass('pump-glow'); }, 1600);
          return;
        }
        shown.push(allData[idx]);
        idx += 1;
        chart.updateSeries([{ data: shown }], true);
        // 动态调整速度:前期70ms,进入爆拉阶段(最后8根)加速到40ms
        if (timer) clearInterval(timer);
        var interval = (idx > allData.length - 8) ? 40 : 70;
        timer = setInterval(step, interval);
      }
      timer = setInterval(step, 70);
    }

    function closeOverlay() {
      if (timer) { clearInterval(timer); timer = null; }
      if (chart) { try { chart.destroy(); } catch (_) {} chart = null; }
      $overlay.removeClass('active');
    }

    $('#xdog-pump-btn').on('click', function (e) {
      e.preventDefault();
      openOverlayAndAnimate();
    });
    $close.on('click', function () { closeOverlay(); });
    $overlay.on('click', function (e) {
      if (e.target === e.currentTarget) closeOverlay();
    });
    $(document).on('keydown', function (e) {
      if (e.key === 'Escape') closeOverlay();
    });
  });

})(jQuery, window, document);
