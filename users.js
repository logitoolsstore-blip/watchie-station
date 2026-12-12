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
  {name:"Demo owner",user:"demo",role:"owner",salt:"9ade2f8d547d8c0a95289f1367a82bd8",hash:"1e1cb4df7c1f8ee9762678d281319babfcb42df36d73293b74efc3d947f9b009",testOnly:true}
]};
