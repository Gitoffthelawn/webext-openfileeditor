/**
 * Created V/20/11/2026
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

let root = (typeof browser == 'object') ? browser : chrome, elem = document.getElementById('sites');

root.storage.local.get('sites').then(function (data) {
	elem.value = data.sites || '';
});

elem.addEventListener('input', function () {
	root.storage.local.set({ sites: elem.value });
});