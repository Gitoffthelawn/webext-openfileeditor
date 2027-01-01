#!/bin/bash
# Created L/13/11/2023
# Updated V/20/11/2026
#
# Copyright 2023-2027 | Fabrice Creuzot (luigifab) <code~luigifab~fr>
# https://github.com/luigifab/webext-openfileeditor
#
# This program is free software, you can redistribute it or modify
# it under the terms of the GNU General Public License (GPL) as published
# by the free software foundation, either version 2 of the license, or
# (at your option) any later version.
#
# This program is distributed in the hope that it will be useful,
# but without any warranty, without even the implied warranty of
# merchantability or fitness for a particular purpose. See the
# GNU General Public License (GPL) for more details.

# made with the help of ChatGPT and fixed by Claude Opus 5.5
# wait: !/var/www/a.b| or !/var/www/a.b:2|  if found, run geany or xdg-open

data=""
while IFS= read -n 1 -r input; do
	if [ "$input" = "|" ]; then
		break
	fi
	data="${data}${input}"
done
data="${data#*!}"

# /var/www/a.b = 12
if (( ${#data} >= 12 )); then

	echo "$(date +%FT%T%:z) $data" >> /tmp/openfileeditor.txt

	# read file name and line number
	filename="$data"
	filenumb=0
	if [[ "$filename" == *":"* ]]; then
		filenumb="${filename##*:}"
		filename="${filename%:*}"
	fi
	[[ "$filenumb" =~ ^[0-9]+$ ]] || filenumb=0

	# if you need to search and replace
	# for example, here, it replaces:
	#  filename=/var/www/pouet/pouet/robots.txt
	# by:
	#  filename=/var/www/test/robots.txt
	#filename=$(echo "$filename" | sed 's/var\/www\/pouet\/pouet/var\/www\/test/')

	# if you need to search and replace with *
	# for example, here, it replaces:
	#  filename=/var/www/cool/zzx/app/code/community/Luigifab/Apijs/Block/Adminhtml/Rewrite/Gallery.php
	# by:
	#  filename=/var/www/cool/code/*/src/app/code/community/Luigifab/Apijs/Block/Adminhtml/Rewrite/Gallery.php
	# then it updates to:
	#  filename=/var/www/cool/code/maho-apijs/src/app/code/community/Luigifab/Apijs/Block/Adminhtml/Rewrite/Gallery.php
	filename=$(echo "$filename" | sed 's/cool\/zzx\/app\/code\/community/cool\/code\/maho*\/src\/app\/code\/community/')
	filename=$(echo "$filename" | sed 's/cool\/zzx\/app\/design/cool\/code\/maho*\/src\/app\/design/')

	# glob only, without splitting the path on spaces
	shopt -s nullglob
	IFS= files=($filename)
	unset IFS
	if [ ${#files[@]} -gt 0 ]; then
		filename="${files[0]}"
	fi

	# only files under /var/www/, without ../
	[[ "$filename" == /var/www/* && "$filename" != */../* ]] || filename="stop: outside /var/www/"

	echo "           update path to $filename" >> /tmp/openfileeditor.txt

	if [[ $filename =~ [[:alnum:]_]+\.[[:alnum:]]+ ]]; then

		if [[ -f $filename ]]; then

			echo "                open file $filename $filenumb" >> /tmp/openfileeditor.txt
			mimetype=$(file --mime-type -b "$filename")

			if [[ $mimetype == image/* ]]; then
				# for image files
				xdg-open "$filename" &
			elif [[ $mimetype == text/* ]]; then
				# for text files
				if command -v geany &> /dev/null; then
					if ((filenumb > 0)); then
						geany "$filename" +"$filenumb" &
					else
						geany "$filename" &
					fi
				else
					xdg-open "$filename" &
				fi
			else
				# for other files
				xdg-open "$filename" &
			fi
		fi
	fi
fi
printf '\x04\x00\x00\x00"ok"'
