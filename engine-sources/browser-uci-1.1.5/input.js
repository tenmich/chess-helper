mergeInto(LibraryManager.library, {
  chess_read_line__deps: ['$Asyncify', '$stringToUTF8'],
  chess_read_line__async: true,
  chess_read_line: function (ptr, cap) {
    return Asyncify.handleAsync(async () => {
      const line = await Module.nextLine();
      stringToUTF8(line, ptr, cap);
      return 1;
    });
  },
});
