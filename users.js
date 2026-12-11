/* Watchie Station - team accounts ("back end").
   Nobody can sign up on the website. Only the accounts here, plus the staff the owner
   adds in Back office > Settings > Team, can log in.
   The owner below starts with a temporary password and must choose a new one on first login.
   Passwords are stored only as salted PBKDF2-SHA256 hashes (150,000 rounds), never as text.
   To reset a forgotten owner password: change "rev" to a new number and put a new salt/hash here
   (ask Claude to make one), then upload this file again. */
window.WS_USERS={rev:2,list:[
  {name:"Kokmeng",user:"kokmeng",role:"owner",salt:"1c224bbe59d5eaa3a1fc16e915b72635",hash:"912ea9849ba694f47b44a3f301f664f9c96c261463f1145ca19ed5dd349cbd49",mustChange:true},
  /* preview-only login: works on the Claude preview, localhost and file:// only, never on your real website */
  {name:"Demo owner",user:"demo",role:"owner",salt:"1aea9ff3fb9075da973bdd8e5f8201d9",hash:"c7293392578412bd52783d792a5fbd9c860dc4889018a391ad6b8b52e2bea503",testOnly:true}
]};
