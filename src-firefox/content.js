/**
 * Created L/13/11/2023
 * Updated V/20/11/2026
 *
 * Copyright 2023-2027 | Fabrice Creuzot (luigifab) <code~luigifab~fr>
 * https://github.com/luigifab/webext-openfileeditor
 *
 * This program is free software, you can redistribute it or modify
 * it under the terms of the GNU General Public License (GPL) as published
 * by the free software foundation, either version 2 of the license, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but without any warranty, without even the implied warranty of
 * merchantability or fitness for a particular purpose. See the
 * GNU General Public License (GPL) for more details.
 */

// handler for openfileeditor links for webpages
// from webpage to content.js (here) to background.js
function OpenFileEditor(ev) {

	"use strict";
	if (!ev.isTrusted)
		return;

	try {
		let value, link = ev.target;
		while (link.parentNode && (link.nodeName !== 'BODY') && !link.classList.contains('openfileeditor'))
			link = link.parentNode;

		// <a href="[xyz://]{filepath}" class="openfileeditor" [data-line="{linenumb}"]>...</a>
		// <a href="..." class="openfileeditor" data-file="{filepath}" [data-line="{linenumb}"]>...</a>
		if (link.nodeName === 'A') {

			value = link.hasAttribute('data-file') ? link.getAttribute('data-file') : link.href.replace(/^\w+:\/\//, '');
			if (link.hasAttribute('data-line'))
				value += ':' + link.getAttribute('data-line');
		}
		// <span class="openfileeditor" data-file="{filepath}" [data-line="{linenumb}"]>...</span>
		// <span class="openfileeditor" [data-line="{linenumb}"]>{filepath}</span>
		else if (link.nodeName === 'SPAN') {

			if (link.hasAttribute('data-file')) {
				value = link.getAttribute('data-file');
				if (link.hasAttribute('data-line'))
					value += ':' + link.getAttribute('data-line');
			}
			else {
				value = link.textContent.trim();
				if (link.hasAttribute('data-line'))
					value += ':' + link.getAttribute('data-line');
			}
		}
		// <button class="openfileeditor" data-file="{filepath}" [data-line="{linenumb}"]>....</button>
		else if (link.nodeName === 'BUTTON') {

			value = link.getAttribute('data-file');
			if (link.hasAttribute('data-line'))
				value += ':' + link.getAttribute('data-line');
		}

		if (value) {
			let root = (typeof browser == 'object') ? browser : chrome;
			// firefox way
			root.runtime.sendMessage({ action: 'OpenFileEditorCallback', value: value }).then(
				function (value) {
					logActionOpenFileEditor('info', 'OpenFileEditor: ' + value);
				},
				function (value) {
					logActionOpenFileEditor('error', 'OpenFileEditor: ' + value);
				}
			);
		}
	}
	catch (e) {
		logActionOpenFileEditor('error', 'OpenFileEditor: ' + e.message);
	}

	ev.stopPropagation();
}

function initOpenFileEditor(elems) {

	"use strict";
	if (elems === false) {
		let observer = new MutationObserver(function (mutations) {
			mutations.forEach(function (mutation) {
				if (mutation.target.id != 'openfileeditorstatus') {
					clearTimeout(delayOpenFileEditor);
					delayOpenFileEditor = setTimeout(function () { initOpenFileEditor(mutation.target); }, 1000);
				}
			});
		});
		observer.observe(document, { subtree: true, childList: true });
	}

	let nb = 0;
	elems = elems || document;

	elems.querySelectorAll('a.openfileeditor, span.openfileeditor, button.openfileeditor').forEach(function (elem) {

		if (elem.classList.contains('openfileeditorok'))
			elem.removeEventListener('click', OpenFileEditor);
		else
			elem.classList.add('openfileeditorok');

		elem.addEventListener('click', OpenFileEditor);

		if (elem.nodeName === 'A')
			elem.onclick = function () { return false; };
		else if (elem.nodeName === 'SPAN')
			elem.setAttribute('style', 'cursor:pointer; text-decoration:underline;');

		nb++;
	});

	logActionOpenFileEditor('info', 'OpenFileEditor: ' + nb + ' link(s)');
}

function logActionOpenFileEditor(type, text) {

	"use strict";
	console[type](text);

	let status = document.getElementById('openfileeditorstatus');
	if (status)
		status.textContent = '(' + type + ') ' + text;
}

let delayOpenFileEditor, root = (typeof browser == 'object') ? browser : chrome;

// only on the enabled websites
root.storage.local.get('sites').then(function (data) {
	// with a dot before, endsWith matches the domain and its subdomains
	// .example.org and .xyz.example.org end with .example.org, but not .evilexample.org
	let host = '.' + location.hostname;
	for (let site of (data.sites || '').split('\n')) {
		site = site.trim();
		if ((site !== '') && host.endsWith('.' + site)) {
			initOpenFileEditor(false);
			break;
		}
	}
});