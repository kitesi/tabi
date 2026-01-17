# Tabi - Window Exporter - Firefox Extension

This is a firefox extension to get all tabs of a current window exported to a file.
Format:

```
https://google.com
https://github.com
https://microsoft.com
```

Simply tap the extension, and it will prompt you to save it as a file. This extension does not handle importing these files. You can do so yourself with:

```
firefox --new-window $(cat tab-urls.txt | tr '\n' ' ')
```

How I import it is through rofi. Upon selection of a tab-urls file, it will run the command above.
