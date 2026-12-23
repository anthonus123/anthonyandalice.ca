// ─────────────────────────────────────────────────────────────
//  Everything you will want to change lives in this one file.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  names: { first: "Anthony Maalouly", second: "Alice Abou-Merhi" },

  // Change this date and the countdown, the date line and the Google and
  // Outlook calendar links all update from it. The iPhone calendar files in
  // assets/calendar/ (EN and FR) hold the date too: update them as well.
  // Format: "YYYY-MM-DDTHH:MM" (Montreal time). The time is only used by
  // the countdown.
  date: "2027-06-26T15:00",
  // Montreal's UTC offset on that date: "-04:00" in summer (EDT), "-05:00" in winter.
  // Keeps the countdown right for guests in other time zones.
  utcOffset: "-04:00",

  // Shown under the date. Keep it vague until the venue is booked.
  place: { en: "Montréal, Canada", fr: "Montréal, Canada" },

  // Where the sign-up form sends its data.
  //  - Locally: "/api/signup" (handled by server.py, saved to data/signups.csv)
  //  - Online: the Guest List's Apps Script web app URL, ending in /exec
  //    (google/apps-script.gs, see README). As soon as this is a real URL,
  //    every copy of the page, the preview included, saves real sign-ups.
  formEndpoint: "https://script.google.com/macros/s/AKfycbz2aAosqUXqeT_8XMIg9tRUhHfJ-IQUcosKEi5lQHyHvWv8ExcwCrCzDdi-WvnYRbZg-A/exec",

  // Optional contact email shown at the bottom. Leave "" to hide the line.
  contactEmail: "",

  // Background music: it starts when the page opens if the browser allows
  // sound, otherwise on the guest's first tap, click or key press. The note
  // button at the top left turns it off and on.
  //  - "assets/music.mp3": loop this audio file
  //  - true: a soft harp melody played by the browser itself (no file needed)
  //  - false: no music and no button
  music: "assets/music.mp3",
};
