(function () {
  // The page only shows "user [at] domain"; the real address is assembled on click,
  // so it never appears in the HTML or the rendered page for scrapers to harvest.
  document.querySelectorAll('.js-email').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      window.location.href = 'mailto:' + link.dataset.user + '@' + link.dataset.domain;
    });
  });

  // Show BibTeX inline. Without JavaScript the link still opens the .txt file.
  document.querySelectorAll('.js-bibtex').forEach(function (link) {
    var block = link.closest('.paper-box-text').querySelector('.bibtex-block');
    if (!block) return;
    var code = block.querySelector('code');
    var copy = block.querySelector('.bibtex-copy');

    link.addEventListener('click', function (event) {
      event.preventDefault();
      if (!block.hidden) {
        block.hidden = true;
        return;
      }
      if (block.dataset.loaded) {
        block.hidden = false;
        return;
      }
      fetch(link.href)
        .then(function (response) {
          if (!response.ok) throw new Error(response.status);
          return response.text();
        })
        .then(function (text) {
          code.textContent = text.trim();
          block.dataset.loaded = '1';
          block.hidden = false;
        })
        .catch(function () {
          window.location.href = link.href;
        });
    });

    copy.addEventListener('click', function () {
      var done = function () {
        copy.textContent = 'Copied';
        setTimeout(function () { copy.textContent = 'Copy'; }, 1500);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code.textContent).then(done);
      } else {
        var range = document.createRange();
        range.selectNodeContents(code);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand('copy');
        selection.removeAllRanges();
        done();
      }
    });
  });

  // Visitor counter. Calls the busuanzi JSONP endpoint directly: its own loader script
  // waits for a DOM-ready event that has already fired when it loads async, so it never
  // filled the number in. The counter appears only once a count arrives.
  var counter = document.querySelector('.visitor-count');
  if (counter) {
    var callback = 'busuanziCallback_' + Date.now();
    var script = document.createElement('script');
    window[callback] = function (data) {
      if (data && data.site_uv) {
        counter.querySelector('.visitor-uv').textContent = Number(data.site_uv).toLocaleString('en-GB');
        counter.hidden = false;
      }
      delete window[callback];
      script.remove();
    };
    script.src = 'https://busuanzi.ibruce.info/busuanzi?jsonpCallback=' + callback;
    script.async = true;
    document.body.appendChild(script);
  }
})();
