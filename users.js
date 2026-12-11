/* Watchie Station - team accounts ("back end").
   Nobody can sign up on the website. Only the accounts here, plus the staff the owner
   adds in Back office > Settings > Team, can log in.
   The owner below uses the password the owner chose (stored only as a hash). "remove" lists old usernames to delete.
   Passwords are stored only as salted PBKDF2-SHA256 hashes (150,000 rounds), never as text.
   To reset a forgotten owner password: change "rev" to a new number and put a new salt/hash here
   (ask Claude to make one), then upload this file again. */
window.WS_USERS={rev:3,remove:["kokmeng","owner"],list:[
  {name:"Watchie Station",user:"watchiestation",role:"owner",salt:"904f3fcc634d816c9e9f4beaecb5533f",hash:"b733ba5e95add4af11b50171bfc646c618a67c56af116640bc588e456b76205a"},
  /* preview-only login: works on the Claude preview, localhost and file:// only, never on your real website */
  {name:"Demo owner",user:"demo",role:"owner",salt:"1aea9ff3fb9075da973bdd8e5f8201d9",hash:"c7293392578412bd52783d792a5fbd9c860dc4889018a391ad6b8b52e2bea503",testOnly:true}
]};
