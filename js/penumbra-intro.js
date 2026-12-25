/* ==========================================================================
   Penumbra Eclipse (js/penumbra-intro.js + css/penumbra-intro.css), main window only.
   - Plays once when the window is created; never on a live theme switch, nor on a hidden (tray) start unless "Clean start" is on (settings.curtain):
     then the window stays hidden until the theme is in, and this file shows it.
   - Opens as soon as the first page is ready (MIN_MS to MAX_MS), and never before the theme's style sheets are in. A click or a key skips it.
   - Aura Studio: on/off (settings.intro) and a preview through window.__PB_INTRO__.play(doc).
   - After an update it opens Aura Studio on "What's new" once.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.documentElement;
  if (window.__PB_INTRO__) return;

  const BOOT_WINDOW_MS = 20000; // older than this: the theme was enabled or reloaded in an open window
  const MIN_MS = 3500;
  const MAX_MS = 5500;
  const SLOW_MS = 12000; // slow start: longest wait for the theme's own style sheets
  const OUT_MS = 900;
  const PAGE_MS = 500; // into the exit, once the hole is already wide
  const SEEN_KEY = 'penumbra-seen-version';

  const shared = (() => { try { return window.opener || window; } catch { return window; } })();
  const IT = /^it/i.test(String(shared.LocalizationManager?.m_strLanguage || navigator.language || ''));
  const MARK =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="pb-mark-intro" x1="3" y1="5" x2="22" y2="18" gradientUnits="userSpaceOnUse"><stop offset=".08" stop-color="#fff"/><stop offset=".5" style="stop-color:var(--aura-accent,#c084fc)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--aura-accent,#c084fc) 35%,#0b0a12)"/></linearGradient></defs>' +
    '<circle cx="12" cy="12" r="11" fill="url(#pb-mark-intro)"/><circle cx="13.3" cy="12.65" r="9.15" fill="#050409"/></svg>';

  const settings = () => { try { return JSON.parse(localStorage.getItem('aura-settings-v1') || '{}') || {}; } catch { return {}; } };
  const version = () => { try { return String(shared.PLUGIN_LIST?.core?.activeTheme?.data?.version || ''); } catch { return ''; } };
  // Display name only, never the account name
  const persona = () => {
    try {
      const self = shared.g_FriendsUIApp?.FriendStore?.self;
      return String(self?.persona?.m_strPlayerName || '');
    } catch { return ''; }
  };

  // Avatar address as Steam builds it; empty until the profile is in, or with no avatar set
  const avatar = () => {
    try {
      const p = shared.g_FriendsUIApp?.FriendStore?.self?.persona;
      return p?.BHasAvatarSet?.() ? String(p.avatar_url_full || '') : '';
    } catch { return ''; }
  };

  // Greeting, one line under it and the light in the sky (css: data-when), by local time.
  // Lines address everyone: no gendered words, no guilt about time spent playing.
  const WORDS = IT ? {
    morning: ['Buongiorno',
      'Caffè e si comincia.', 'La giornata parte da qui.', 'Una partita prima di tutto il resto?',
      'Oggi può essere una gran bella giornata.', 'Il sole è su, e ci sei anche tu.', 'Stiracchiati, c’è tempo.',
      'Prima un sorriso, poi il resto.', 'Giornata nuova, partita nuova.', 'Hai dormito bene? Lo spero.',
      'Che bello iniziare la giornata con te.', 'Fai con calma, il mondo aspetta.', 'Ti auguro una mattina leggera.',
      'Apri le finestre, poi apri un gioco.', 'Oggi andrà bene, me lo sento.', 'La colazione dei campioni prevede una partita.',
      'Un passo alla volta, senza fretta.', 'Il sole si è alzato apposta per te.', 'Cinque minuti ancora? Concessi.',
      'Il mattino ha l’oro in bocca, e un controller in mano.', 'Che sia una giornata gentile con te.', 'Prima missione: stare bene.',
      'La luce di oggi ti dona.', 'Si riparte da zero, ed è bellissimo.', 'Un buon caffè e tutto si aggiusta.',
      'Oggi scegli tu il ritmo.', 'Il mondo si sveglia piano, fallo anche tu.'],
    noon: ['Buon pranzo',
      'Una pausa ci sta tutta.', 'Giusto il tempo di una partita.', 'Metà giornata è andata.',
      'Hai mangiato qualcosa di buono?', 'Stacca un attimo, te lo meriti.', 'Prima il pranzo, poi i boss.',
      'Ricarica le energie, anche le tue.', 'Un boccone e si riparte.', 'La pausa migliore è quella con te.',
      'Bevi un po’ d’acqua, fidati.', 'Il resto può aspettare dieci minuti.',
      'Che profumino. Cosa c’è di buono?', 'Pancia piena, controller carico.', 'Il dolce è una partita veloce.',
      'Sei a metà strada, e vai benissimo.', 'Oggi stai facendo più di quanto credi.', 'Mangia con calma, io non scappo.',
      'Un caffè dopo pranzo e siamo a posto.', 'Salva i progressi, è ora di pranzo.', 'Pausa ufficiale, firmata Penumbra.',
      'Sole alto, spirito pure.', 'Ti meriti anche il bis.', 'Punti vita in ricarica.'],
    afternoon: ['Buon pomeriggio',
      'Il momento giusto per giocare.', 'Da dove riprendiamo?', 'Il pomeriggio è lungo.',
      'Come sta andando la giornata?', 'Una merenda e una partita?', 'Stai andando alla grande.',
      'Qui c’è sempre posto per te.', 'Mettiti a tuo agio, ci penso io.', 'Un po’ di tempo solo per te.',
      'C’è un’avventura che ti aspetta.', 'Respira, adesso si gioca.',
      'Il più è fatto, adesso il bello.', 'Qualunque giornata sia, qui si sta bene.', 'Una pausa non è tempo perso.',
      'La luce delle quattro è la migliore.', 'Oggi hai già fatto tanto.', 'Un giro veloce, o uno lunghissimo.',
      'Riprendi pure da dove eri, ti ho tenuto il posto.', 'Il tè è pronto, manca solo il gioco.', 'Quello che ti va, quando ti va.',
      'Che gioia vederti, parola di eclissi.', 'Piccola pausa, grande avventura.', 'Missione secondaria: rilassarsi.',
      'Metti la tua canzone preferita e parti.', 'Ricordati di sgranchire le spalle.'],
    evening: ['Buonasera',
      'La serata è tua.', 'Luci basse, si gioca.', 'Cosa giochiamo stasera?',
      'Com’è andata oggi? Ora si stacca.', 'Il meglio della giornata comincia adesso.', 'Hai fatto abbastanza per oggi.',
      'Copertina, cuffie e via.', 'Lascia fuori i pensieri, qui si sta bene.', 'Ti aspettavo.',
      'Stasera si fa quello che piace a te.', 'Bella serata per una bella storia.', 'Oggi è andata, e te la sei cavata bene.',
      'Giù le scarpe, su il volume.', 'Il divano ha chiesto di te.', 'La cena, una partita, e il mondo è a posto.',
      'Se è stata dura, adesso è finita.', 'Questa parte della giornata è solo tua.', 'Le stelle sono già in posizione.',
      'Un bel respiro. Ecco, così.', 'Domani è domani. Adesso si gioca.', 'Stasera offro io: tutta la libreria.',
      'Una serata semplice, di quelle belle.', 'Spegni le notifiche, accendi la fantasia.', 'Che tramonto, oggi. Quasi come te.',
      'Hai portato a casa anche questa.', 'C’è un salvataggio che sente la tua mancanza.', 'Sei nel posto giusto al momento giusto.'],
    night: ['Notte fonda',
      'Ancora una partita, poi a letto.', 'Fuori è buio, qui comincia il bello.', 'Il mondo dorme, tu giochi.',
      'Solo tu, le stelle e un buon gioco.', 'Piano, che dormono tutti.', 'Ti faccio un po’ di luce.',
      'Le storie migliori succedono di notte.', 'Niente sonno? Ti tengo compagnia.', 'La luna fa il tifo per te.',
      'Quando hai sonno, io resto qui.', 'Che silenzio. Che pace.',
      'Cuffie su, che la notte è lunga.', 'I pensieri di notte pesano di più: lasciali qui.', 'Il boss finale è il sonno.',
      'Una coperta, una storia, e il resto non conta.', 'Domani puoi rimediare a tutto.', 'La notte è gentile con chi gioca.',
      'Se è stata una giornataccia, qui è finita.', 'Anche le stelle fanno le ore piccole.', 'Solo un livello. Ci credo, davvero.',
      'Nessuno ti cerca, nessuno ti corre dietro.', 'Sogni d’oro, quando sarà il momento.', 'A quest’ora si dicono le cose vere: ti voglio bene.',
      'Abbassa la luce, i tuoi occhi ringraziano.'],
    any: ['Che bello rivederti.', 'Bello averti qui.', 'Questo posto è più bello con te.', 'Fai come a casa tua.',
      'È sempre un piacere.', 'Oggi si vince. O si ride, va bene uguale.', 'Tutto pronto, mancavi solo tu.',
      'Scegli un gioco, al resto penso io.', 'Anche l’eclissi si è messa in posa per te.', 'Divertiti, è l’unica regola.',
      'Un abbraccio, e poi si gioca.', 'Sono di parte, ma sei forte.',
      'Il tuo posto preferito, spero.', 'Questa storia parla di te.', 'Se nessuno te l’ha detto oggi: sei importante.',
      'Va bene anche solo guardare la libreria.', 'Vincere è bello, esserci di più.', 'Un gioco nuovo o uno del cuore?',
      'Hai buon gusto, si vede dalla skin.', 'Ogni volta che torni, qui si accende la luce.', 'Oggi niente è troppo difficile.',
      'Non serve finirli tutti. Serve divertirsi.', 'Se perdi, non lo dico a nessuno.', 'La tua libreria è piena di bei ricordi.',
      'Pollice in su da parte mia.', 'Sei più in gamba di quanto pensi.', 'Si può sempre ricominciare dall’ultimo salvataggio.',
      'Niente classifiche qui, solo affetto.', 'Facciamo qualcosa di bello?', 'Un sorriso, che ti sto guardando.',
      'Ho lucidato la luna apposta.', 'Nessuna fretta, nessun timer.', 'Il gioco di oggi sarà quello giusto.',
      'A volte basta una partita per stare meglio.', 'Porta con te un po’ di questa luce.', 'Tifo per te, sempre.'],
    week: {
      0: ['Domenica: vietato avere fretta.', 'Oggi il pigiama è l’armatura migliore.', 'Domenica lenta, come piace a noi.', 'La domenica è fatta per questo.', 'Divano, gioco, domenica. Perfetto.'],
      1: ['Il lunedì fa meno paura in due.', 'Forza, il lunedì passa.', 'Lunedì sconfitto. Punti esperienza ottenuti.', 'Settimana nuova, livello nuovo.', 'Lunedì, ma con stile.'],
      2: ['Martedì, e già meglio di ieri.', 'Un martedì qualunque può diventare bello.'],
      3: ['Metà settimana, sei a buon punto.', 'Mercoledì: da qui è tutta discesa.', 'Giro di boa della settimana.'],
      4: ['Giovedì: il weekend si vede già.', 'Ancora un piccolo sforzo, e poi festa.'],
      5: ['È venerdì! Senti che aria.', 'Venerdì: modalità relax attivata.', 'Ce l’hai fatta, è venerdì.', 'Il weekend è dietro l’angolo.', 'Venerdì: missione compiuta.'],
      6: ['Sabato! Tutto il tempo che vuoi.', 'Di sabato le partite durano di più.', 'Sabato libero, cuore leggero.', 'Il sabato è tuo, goditelo.', 'Nessuna sveglia, solo giochi.'],
    },
  } : {
    morning: ['Good morning',
      'Coffee first, then we play.', 'The day starts here.', 'One game before everything else?',
      'Today could be a really good day.', 'The sun is up, and so are you.', 'Have a stretch, there’s time.',
      'Smile first, everything else later.', 'New day, new game.', 'Slept well? I hope so.',
      'Lovely to start the day with you.', 'Take it easy, the world can wait.', 'Have a light and easy morning.',
      'Open the windows, then open a game.', 'Today will go well, I can feel it.', 'A champion’s breakfast includes one game.',
      'One step at a time, no rush.', 'Five more minutes? Granted.', 'May today be kind to you.',
      'First quest: feel good.', 'Today’s light suits you.', 'A fresh start, and it’s lovely.',
      'Good coffee fixes most things.', 'You set the pace today.', 'The world wakes up slowly, so can you.'],
    noon: ['Enjoy your lunch',
      'You earned a break.', 'Just enough time for a game.', 'Halfway through the day.',
      'Had something good to eat?', 'Step away for a bit, you deserve it.', 'Lunch first, bosses later.',
      'Recharge, you too.', 'A quick bite and off we go.', 'The best breaks are the ones with you.',
      'Drink some water, trust me.', 'The rest can wait ten minutes.',
      'Something smells great. What’s cooking?', 'Full stomach, full battery.', 'Dessert is a quick game.',
      'Halfway there, and doing great.', 'You’re doing more than you think today.', 'Eat slowly, I’m not going anywhere.',
      'Save your progress, it’s lunchtime.', 'Official break, signed by Penumbra.', 'Sun’s up high, spirits too.',
      'You deserve seconds.', 'Health points recharging.'],
    afternoon: ['Good afternoon',
      'A good time to play.', 'Where were we?', 'The afternoon is long.',
      'How is your day going?', 'A snack and a game?', 'You’re doing great.',
      'There’s always a place for you here.', 'Get comfortable, I’ve got this.', 'A little time just for you.',
      'An adventure is waiting for you.', 'Breathe. Now we play.',
      'The hard part is done, now the fun one.', 'Whatever the day is like, it’s nice in here.', 'A break is never wasted time.',
      'Afternoon light is the best light.', 'You’ve done a lot already today.', 'A quick round, or a very long one.',
      'Pick up where you left off, I saved your seat.', 'Tea is ready, only the game is missing.', 'Whatever you like, whenever you like.',
      'Small break, big adventure.', 'Side quest: relax.', 'Put on your favourite song and go.',
      'Remember to stretch your shoulders.'],
    evening: ['Good evening',
      'The evening is yours.', 'Lights down, game on.', 'What are we playing tonight?',
      'How was today? Time to unwind.', 'The best part of the day starts now.', 'You’ve done enough for today.',
      'Blanket, headphones, go.', 'Leave your worries outside.', 'I was waiting for you.',
      'Tonight we do what you like.', 'A fine evening for a fine story.', 'You made it through today. Well done.',
      'Shoes off, volume up.', 'The sofa was asking about you.', 'Dinner, a game, and all is well.',
      'If it was a hard day, it’s over now.', 'This part of the day is all yours.', 'The stars are in position.',
      'A deep breath. There, like that.', 'Tomorrow is tomorrow. Now we play.', 'Tonight is on me: the whole library.',
      'A simple evening, the good kind.', 'Notifications off, imagination on.', 'Lovely sunset today. Almost like you.',
      'There’s a save file that misses you.', 'Right place, right time.'],
    night: ['Late night',
      'One more game, then bed.', 'Dark outside, bright in here.', 'The world sleeps, you play.',
      'Just you, the stars and a good game.', 'Quietly now, everyone’s asleep.', 'Let me get the light for you.',
      'The best stories happen at night.', 'Can’t sleep? I’ll keep you company.', 'The moon is rooting for you.',
      'When you get sleepy, I’ll be here.', 'So quiet. So peaceful.',
      'Headphones on, the night is long.', 'Thoughts weigh more at night: leave them here.', 'The final boss is sleep.',
      'A blanket, a story, nothing else matters.', 'Tomorrow can fix everything.', 'The night is kind to those who play.',
      'If it was a rough day, it ends here.', 'Even the stars stay up late.', 'Just one level. I believe you, really.',
      'No one is chasing you now.', 'Sweet dreams, when the time comes.', 'Dim the lights, your eyes will thank you.'],
    any: ['So good to see you again.', 'Glad you’re here.', 'This place is nicer with you in it.', 'Make yourself at home.',
      'Always a pleasure.', 'Today we win. Or laugh, that works too.', 'All set, we were only missing you.',
      'Pick a game, I’ll do the rest.', 'Even the eclipse posed for you.', 'Have fun, that’s the only rule.',
      'A hug first, then we play.', 'I’m biased, but you’re great.',
      'Your favourite place, I hope.', 'You’re the main character of this story.', 'If no one told you today: you matter.',
      'Just browsing the library is fine too.', 'Winning is nice, being here is nicer.', 'Something new or an old favourite?',
      'You have good taste, the skin says so.', 'Every time you return, a light comes on.', 'Nothing is too hard today.',
      'No need to finish them all. Just enjoy them.', 'If you lose, I won’t tell anyone.', 'Your library is full of good memories.',
      'Thumbs up from me.', 'You’re better at this than you think.', 'There’s always the last save to go back to.',
      'No leaderboards here, only affection.', 'Shall we do something nice?', 'Smile, I’m watching.',
      'I polished the moon just for this.', 'No rush, no timer.', 'Today’s pick will be the right one.',
      'Sometimes one game makes it all better.', 'Take a bit of this light with you.', 'Always rooting for you.'],
    week: {
      0: ['Sunday: no rushing allowed.', 'Pyjamas are the best armour today.', 'A slow Sunday, just how we like it.', 'Sundays are made for this.', 'Sofa, game, Sunday. Perfect.'],
      1: ['Mondays are easier together.', 'Hang in there, Monday will pass.', 'Monday defeated. Experience gained.', 'New week, new level.', 'Monday, but with style.'],
      2: ['Tuesday, and already better than yesterday.', 'Any Tuesday can turn out lovely.'],
      3: ['Midweek already, you’re doing well.', 'Wednesday: all downhill from here.'],
      4: ['Thursday: you can see the weekend from here.', 'One last push, then we celebrate.'],
      5: ['It’s Friday! Feel that?', 'Friday: relax mode on.', 'You made it, it’s Friday.', 'The weekend is right around the corner.', 'Friday: mission accomplished.'],
      6: ['Saturday! All the time you want.', 'Games last longer on Saturdays.', 'Free Saturday, light heart.', 'Saturday is yours, enjoy it.', 'No alarms, just games.'],
    },
  };
  // Month-day, or days from Easter ("e-47"). Italian has the Italian holidays, English the widely shared ones.
  const DAYS = IT ? {
    '1-1': ['Buon anno', 'Primo gioco dell’anno: scegli bene.', 'Un anno intero di belle partite.', 'Ti auguro un anno bellissimo.', 'Pagina uno di trecentosessantacinque.'],
    '1-6': ['Buona Epifania', 'Niente carbone per te.', 'Nella calza c’è una partita.', 'Le feste finiscono, il bello no.', 'La Befana è passata, e ha lasciato dolci.'],
    '2-14': ['Buon San Valentino', 'Un po’ d’amore anche da qui.', 'Player 2 o no, ti si vuole bene.', 'Ti voglio bene, sappilo.', 'Cioccolatini e una partita?'],
    'e-47': ['Buon Carnevale', 'Oggi puoi essere chi vuoi.', 'Coriandoli ovunque, tranne sulla tastiera.', 'Ogni skin vale.', 'Chiacchiere, frittelle e giochi.'],
    '3-8': ['Buon 8 marzo', 'Una mimosa per chi rende il mondo migliore.', 'Un pensiero a tutte le donne, oggi e sempre.', 'Giochiamo tutti nella stessa squadra.'],
    '4-1': ['Buon pesce d’aprile', 'Controlla la schiena.', 'Half-Life 3 è uscito. Forse.', 'Oggi non fidarti di nessuno. Di me sì.', 'Le tue partite salvate ci sono ancora, promesso.'],
    'e0': ['Buona Pasqua', 'Che la sorpresa nell’uovo sia bella.', 'Oggi le uova sono tutte easter egg.', 'Colomba, cioccolato e una partita.', 'Una giornata dolce, te la meriti.'],
    'e1': ['Buona Pasquetta', 'Grigliata o partita? Tutte e due.', 'Se piove, sai dove trovarmi.', 'C’è ancora cioccolato, vero?', 'Oggi si sta in compagnia.'],
    '4-25': ['Buon 25 aprile', 'Buona Festa della Liberazione.', 'Un giorno per ricordare, e per stare bene.', 'La libertà è bella, teniamocela stretta.'],
    '5-1': ['Buon Primo Maggio', 'Oggi si riposa. È la regola.', 'L’unico lavoro di oggi: divertirsi.', 'Hai lavorato abbastanza.', 'Festa per chi si dà da fare.'],
    '5-4': ['Che la Forza sia con te', 'Oggi giocare tu devi.', 'Una galassia lontana, a un clic da qui.', 'Il lato oscuro ha una bella skin.'],
    '6-2': ['Buon 2 giugno', 'Buona Festa della Repubblica.', 'Naso all’insù, passano le Frecce.', 'Festa di tutti, quindi anche tua.'],
    '8-15': ['Buon Ferragosto', 'Anguria, ombra e una partita.', 'Fuori quaranta gradi, qui si sta freschi.', 'Mare o monitor, basta che ti rilassi.', 'Oggi vietato fare sul serio.'],
    '9-12': ['Buon compleanno, Steam', 'Dal 2003 a svuotarci il portafoglio.', 'Una candelina per ogni gioco mai iniziato.', 'Tanti ricordi, e tu ci sei dentro.'],
    '10-31': ['Buon Halloween', 'Dolcetto o boss finale?', 'Se senti un rumore, era il gioco. Forse.', 'La zucca ti sorride.', 'Se hai paura, resto qui con te.'],
    '11-1': ['Buon Ognissanti', 'Una giornata tranquilla, tutta per te.', 'Coperta, tè caldo e una bella storia.', 'Oggi si va piano.'],
    '12-8': ['Buona Immacolata', 'Oggi si fa l’albero!', 'Lucine accese, comincia la magia.', 'Il Natale si sente già.', 'La stella in cima mettila tu.'],
    '12-24': ['Buona Vigilia', 'Senti le campanelle?', 'Una partita mentre aspettiamo Babbo Natale.', 'Stasera brilla tutto un po’ di più.', 'I regali sono al sicuro. Non sbirciare.'],
    '12-25': ['Buon Natale', 'Il regalo più bello è averti qui.', 'Pandoro o panettone? Rispetto entrambi.', 'Ti auguro una giornata piena di luce.', 'Un abbraccio grande, da tutta l’eclissi.'],
    '12-26': ['Buon Santo Stefano', 'Avanzi, divano e giochi: il piano perfetto.', 'Proviamo i regali?', 'Oggi si digerisce giocando.', 'Le feste continuano, per fortuna.'],
    '12-31': ['Buon San Silvestro', 'L’ultima partita dell’anno, falla bella.', 'Grazie per quest’anno insieme.', 'Ne hai fatta di strada quest’anno.', 'Si parte col conto alla rovescia?'],
  } : {
    '1-1': ['Happy New Year', 'First game of the year: choose well.', 'A whole year of great games.', 'Have a wonderful year.', 'Page one of three hundred and sixty-five.'],
    '2-14': ['Happy Valentine’s Day', 'A little love from here, too.', 'Player 2 or not, you are loved.', 'You matter, just so you know.', 'Chocolates and a game?'],
    '3-8': ['Happy Women’s Day', 'To the women who make the world better.', 'Today and every other day.', 'We all play on the same team.'],
    '3-17': ['Happy St Patrick’s Day', 'May your loot be lucky.', 'Four-leaf clover equipped.', 'There’s gold at the end of this rainbow.'],
    '4-1': ['Happy April Fools’ Day', 'Check your back.', 'Half-Life 3 is out. Maybe.', 'Trust no one today. Except me.', 'Your saves are still there, relax.'],
    'e0': ['Happy Easter', 'Every egg is an easter egg today.', 'Chocolate and a game?', 'Have a sweet day, you deserve it.', 'Hope there’s a nice surprise inside.'],
    'e1': ['Happy Easter Monday', 'There’s still chocolate, right?', 'One more day to take it slow.', 'If it rains, you know where I am.'],
    '5-1': ['Happy May Day', 'Today’s only job: have fun.', 'You’ve worked hard enough.', 'Rest is part of the game.'],
    '5-4': ['May the Force be with you', 'Play today, you must.', 'A galaxy far away, one click from here.', 'The dark side has a nice skin.'],
    '9-12': ['Happy birthday, Steam', 'Emptying our wallets since 2003.', 'A candle for every game never started.', 'So many memories, and you’re in them.'],
    '10-31': ['Happy Halloween', 'Trick, treat or final boss?', 'That noise was the game. Probably.', 'The pumpkin is smiling at you.', 'If you get scared, I’m right here.'],
    '12-24': ['Merry Christmas Eve', 'Can you hear the bells?', 'One game while we wait for Santa.', 'Everything shines a little more tonight.', 'The presents are safe. No peeking.'],
    '12-25': ['Merry Christmas', 'The best gift is having you here.', 'Have a day full of light.', 'A big hug from the whole eclipse.', 'Cookies, blanket, games.'],
    '12-26': ['Happy Boxing Day', 'Leftovers, sofa, games: the perfect plan.', 'Shall we try the presents?', 'The holidays go on, luckily.'],
    '12-31': ['Happy New Year’s Eve', 'Last game of the year, make it a good one.', 'Thank you for this year together.', 'You’ve come a long way this year.', 'Ready for the countdown?'],
  };
  // Days from Easter Sunday (Gregorian computus); UTC, so daylight saving never shifts it
  function fromEaster(date) {
    const y = date.getFullYear();
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return Math.round((Date.UTC(y, date.getMonth(), date.getDate()) - Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)) / 864e5);
  }
  // A random line not shown lately; the holiday's own lines come first
  const LINES_KEY = 'penumbra-intro-lines';
  function pick(...pools) {
    let seen = [];
    try { seen = [].concat(JSON.parse(localStorage.getItem(LINES_KEY)) || []); } catch {}
    const fresh = pools.map((p) => p.filter((x) => !seen.includes(x))).find((p) => p.length) || pools[pools.length - 1];
    const line = fresh[Math.floor(Math.random() * fresh.length)];
    try { localStorage.setItem(LINES_KEY, JSON.stringify([...seen.filter((x) => x !== line), line].slice(-40))); } catch {}
    return line;
  }
  // Holidays with their own sky (css: .pb-sky-*)
  const SKIES = { '12-24': 'snow', '12-25': 'snow', '12-26': 'snow', '12-31': 'fireworks', '1-1': 'fireworks', '10-31': 'bats' };
  function moment(date = new Date()) {
    const h = date.getHours();
    const when = h < 5 || h >= 23 ? 'night' : h < 12 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening';
    const [word, ...lines] = WORDS[when];
    const day = `${date.getMonth() + 1}-${date.getDate()}`;
    const [feast, ...own] = DAYS[`e${fromEaster(date)}`] || DAYS[day] || [];
    return { when, sky: SKIES[day] || '', word: feast || word, line: pick(own, [...lines, ...WORDS.any, ...(WORDS.week[date.getDay()] || [])]) };
  }

  const div = (doc, cls, parent) => {
    const n = doc.createElement('div');
    n.className = cls;
    parent.appendChild(n);
    return n;
  };

  let active = null;

  // Small surprises in the sky: about one start in two has none, a holiday sky takes their place
  const EGGS = [['star', 0.25], ['pad', 0.08], ['aurora', 0.07], ['cat', 0.06], ['ufo', 0.04]];
  function roll() {
    let r = Math.random();
    for (const [name, chance] of EGGS) if ((r -= chance) < 0) return name;
    return '';
  }
  const svg = (box, body) => `<svg viewBox="0 0 ${box}" fill="none" aria-hidden="true">${body}</svg>`;
  const PAD = [[9, 30], [20, 12], [36, 9], [44, 15], [66, 15], [74, 9], [90, 12], [101, 30], [107, 58], [98, 70], [88, 65], [75, 48], [35, 48], [22, 65], [12, 70], [3, 58]];
  const ART = {
    pad: svg('110 80', `<path pathLength="1" d="M${PAD.map((p) => p.join(' ')).join('L')}Z"/>` +
      [...PAD, [30, 29], [80, 23], [86, 29], [74, 29], [80, 35]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.7}"/>`).join('')),
    cat: svg('72 64', '<path class="pb-cat-tail" d="M48 62Q66 58 60 40"/><path class="pb-cat-body" d="M18.5 9Q22 10 25.5 15 32 12.5 38.5 15 42 10 45.5 9 48 17 47 25 45.5 32 40.5 35 51 44 51 64H13Q13 44 23.5 35 18.5 32 17 25 16 17 18.5 9Z"/>' +
      '<g class="pb-cat-eyes"><circle cx="27" cy="25" r="2.3"/><circle cx="37" cy="25" r="2.3"/></g>'),
    ufo: svg('64 34', '<path d="M20 15a12 11 0 0 1 24 0Z" fill="#bfe9ff" fill-opacity=".75"/><ellipse cx="32" cy="18" rx="28" ry="7" fill="#8a93a8"/><ellipse cx="32" cy="16.4" rx="26" ry="5" fill="#c3cad8"/>' +
      '<circle cx="14" cy="19.5" r="1.8" fill="#7dffb2"/><circle cx="26" cy="22" r="1.8" fill="#ffe27d"/><circle cx="38" cy="22" r="1.8" fill="#7dffb2"/><circle cx="50" cy="19.5" r="1.8" fill="#ffe27d"/>'),
    bat: svg('64 28', '<path d="M32 9 29 4 28 9Q18 2 2 6 10 10 11 18 17 13 22 19 27 17 32 26 37 17 42 19 47 13 53 18 54 10 62 6 46 2 36 9L35 4Z"/>'),
    burst: svg('100 100', Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2, r = i % 2 ? 46 : 36, p = (k) => `${(50 + Math.cos(a) * k).toFixed(1)} ${(50 + Math.sin(a) * k).toFixed(1)}`;
      return `<path d="M${p(r * 0.5)}L${p(r)}"/>`;
    }).join('')),
  };
  function decorate(doc, el, orb, sky, egg) {
    if (doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const put = (cls, art = '', parent = el, before = orb) => {
      const d = doc.createElement('div');
      d.className = cls;
      d.innerHTML = art;
      parent.insertBefore(d, before);
      return d;
    };
    if (sky === 'snow') { put('pb-sky-snow is-far'); put('pb-sky-snow'); }
    if (sky === 'fireworks') for (let i = 0; i < 5; i++) put('pb-sky-burst', ART.burst);
    if (sky === 'bats') { el.classList.add('is-spooky'); for (let i = 0; i < 4; i++) put('pb-sky-bat', ART.bat); }
    if (sky || !egg) return;
    if (egg === 'cat') { put('pb-egg-cat', ART.cat, orb, orb.querySelector('.pb-intro-moon')); return; }
    // Left or right of the eclipse, never behind the words
    const right = Math.random() < 0.5;
    const d = put(`pb-egg-${egg}${right ? ' is-right' : ''}`, ART[egg]);
    d.style.setProperty('--pb-x', `${Math.round(6 + Math.random() * 14)}%`);
    d.style.setProperty('--pb-y', `${Math.round(9 + Math.random() * 16)}%`);
  }

  // ready(): may the eclipse open? onOpen(): the hole is wide enough for Steam's own page view
  function play(doc, { ready = () => true, hold = () => false, onOpen, onEnd, date, egg = roll() } = {}) {
    active?.end();
    const win = doc.defaultView;
    const el = doc.createElement('div');
    el.className = 'pb-intro';
    el.setAttribute('aria-hidden', 'true');
    const now = moment(date);
    const hello = () => (persona() ? `${now.word}, ${persona()}` : now.word);
    el.dataset.when = now.when;
    div(doc, 'pb-intro-horizon', el);
    div(doc, 'pb-intro-stars', el);
    div(doc, 'pb-intro-stars is-far', el);
    const orb = div(doc, 'pb-intro-orb', el);
    for (const part of ['corona', 'rays', 'sun', 'wave', 'moon', 'ring', 'bead']) div(doc, `pb-intro-${part}`, orb);
    const mark = div(doc, 'pb-intro-mark', orb);
    mark.innerHTML = MARK;
    // The user's avatar takes the place of the logo once it has loaded; the logo stays if it cannot
    let face = '';
    const showFace = () => {
      const url = avatar();
      if (!url || url === face) return;
      face = url;
      const img = doc.createElement('img');
      img.alt = '';
      img.onload = () => {
        if (url !== face) return;
        mark.querySelector('img')?.remove();
        mark.appendChild(img);
        mark.classList.add('has-face');
      };
      img.src = url;
    };
    showFace();
    decorate(doc, el, orb, now.sky, egg);
    const text = div(doc, 'pb-intro-text', el);
    const greet = div(doc, 'pb-intro-hello', text);
    div(doc, 'pb-intro-line', text).textContent = now.line;
    const ver = div(doc, 'pb-intro-ver', el);
    greet.textContent = hello();
    ver.textContent = `Penumbra ${version()}`.trim();
    doc.documentElement.appendChild(el);

    let t0 = win.performance.now();
    const timers = new Set();
    const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let leaving = false;
    let named = Boolean(persona());
    let opened = false;
    const open = () => { if (!opened) { opened = true; onOpen?.(); } };

    function end() {
      if (active !== me) return;
      active = null;
      for (const id of timers) win.clearTimeout(id);
      win.removeEventListener('keydown', skip, true);
      el.remove();
      open();
      onEnd?.();
    }
    function leave() {
      if (leaving) return;
      leaving = true;
      const plain = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.classList.add('is-out');
      if (plain) el.classList.add('is-plain');
      later(open, plain ? 0 : PAGE_MS);
      later(end, plain ? 260 : OUT_MS);
    }
    function skip(e) {
      if (leaving || (e.type === 'keydown' && e.repeat)) return;
      e.preventDefault();
      e.stopPropagation();
      leave();
    }
    // Bounded wait: MAX_MS at most
    function check() {
      const age = win.performance.now() - t0;
      if (!hold() && (age >= MAX_MS || (age >= MIN_MS && ready()))) return leave();
      if (!named && persona()) { named = true; greet.textContent = hello(); }
      showFace();
      later(check, 90);
    }
    const me = { end };
    active = me;
    el.addEventListener('pointerdown', skip);
    // On window: runs before Aura Studio's own Esc handler
    win.addEventListener('keydown', skip, true);
    // Two frames in a row: the boot work is out of the way. The timer covers a window that draws none.
    let started = false;
    const start = () => {
      if (started || active !== me) return;
      started = true;
      t0 = win.performance.now();
      el.classList.add('is-on');
      check();
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(start));
    later(start, 900);
  }

  // Web start page: Steam says when it has loaded. Library Home: our dashboard is in place.
  function firstPageReady() {
    try {
      const m = shared.MainWindowBrowserManager;
      const path = String(m?.m_lastLocation?.pathname || '');
      if (/^\/browser/.test(path)) return !m.m_bLoading;
      if (/^\/library\/home/.test(path)) return settings().home === 'steam' || Boolean(document.querySelector('.pb-home'));
    } catch {}
    return true;
  }

  function whatsNew() {
    const now = version();
    if (!now) return;
    try {
      if (localStorage.getItem(SEEN_KEY) === now) return;
      localStorage.setItem(SEEN_KEY, now);
    } catch { return; } // storage refused: never nag at every start
    window.__AURA_STUDIO__?.open?.(document, 'news');
  }

  window.__PB_INTRO__ = { play };

  if (performance.now() > BOOT_WINDOW_MS) {
    root.setAttribute('data-pb-intro', 'done');
    return;
  }
  const curtain = document.hidden && settings().curtain === true;
  const show = () => {
    if (!curtain || !document.hidden) return;
    try { window.SteamClient['Window']['ShowWindow'](); window.SteamClient['Window']['BringToFront'](); } catch {}
  };
  const plain = settings().intro === 'off';
  if ((document.hidden && !curtain) || (plain && !curtain)) {
    root.setAttribute('data-pb-intro', 'done');
    if (!document.hidden) setTimeout(whatsNew, 2500);
    return;
  }
  const waitFrom = performance.now();
  const waited = () => performance.now() - waitFrom >= SLOW_MS;
  // Every style sheet of this theme has arrived (a failed one keeps sheet null: waited() bounds it)
  const styled = () => {
    const links = [...document.querySelectorAll('link[rel~="stylesheet"]')];
    const own = links.find((l) => l.href.includes('/css/penumbra-intro.css'));
    const base = own ? own.href.split('/css/penumbra-intro.css')[0] : '';
    return !base || waited() || links.every((l) => l.sheet || !l.href.startsWith(base));
  };
  const boot = () => play(document, {
    ready: firstPageReady,
    hold: () => !styled(),
    onOpen: () => root.setAttribute('data-pb-intro', 'done'),
    onEnd: () => setTimeout(whatsNew, 700),
  });
  // This file can beat its own style sheet: until that one is in, the eclipse would draw unstyled
  const covered = () => getComputedStyle(root).getPropertyValue('--pb-intro-css').trim() === '1';
  (function begin() {
    if (plain ? !styled() : !covered()) {
      if (waited()) { root.setAttribute('data-pb-intro', 'done'); show(); }
      else setTimeout(begin, 30);
      return;
    }
    if (plain) {
      root.setAttribute('data-pb-intro', 'done');
      show();
      setTimeout(whatsNew, 2500);
      return;
    }
    root.setAttribute('data-pb-intro', 'hold');
    // "hold" keeps the Store view one line high: whatever goes wrong, it must be let go
    const release = () => {
      if (root.getAttribute('data-pb-intro') !== 'hold') return;
      try { active?.end(); } catch {}
      document.querySelector('.pb-intro')?.remove();
      root.setAttribute('data-pb-intro', 'done');
    };
    setTimeout(release, 20000);
    try { boot(); } catch { release(); }
    show();
  })();
})();
