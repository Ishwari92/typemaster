export const WORDS = `
the be of and to in he have it that for they with as not on she at by this we you do but from or which one would all
will there say who make when can more if no man out other so what time up go about than into could state only new year
some take come these know see use get like then first any work now may such give over think most even find day also after
way many must look before great back through long where much should well people down own just because good each those feel
seem how high too place little world very still nation hand old life tell write become here show house both between need
mean call develop under last right move thing general school never same another begin while number part turn real leave
might want point form off child few small since against ask late home interest large person end open public follow during
present without again hold govern around possible head consider word program problem however lead system set order eye plan
run keep face fact group play stand increase early course change help line city river mountain garden window morning winter
summer music letter paper story simple bright quiet gentle travel journey ocean forest island bridge market kitchen coffee
bread water light shadow silver golden green yellow purple orange circle square corner center travel moment second minute
memory number answer question reason choice chance effort result design pattern texture signal engine machine wheel road
street village country border region climate weather thunder breeze planet orbit rocket science theory method measure
balance weight strength energy power motion speed rhythm melody voice silence language meaning sentence chapter author
reader library museum artist canvas picture camera mirror candle blanket pillow button pocket jacket leather cotton
friend family parent brother sister neighbor teacher student doctor lawyer farmer driver sailor pilot leader member
build carry catch choose climb cover create dance decide deliver discover draw drive earn enjoy enter explain explore
finish gather grow happen hurry imagine improve include invite join jump laugh learn listen notice offer paint pass
practice prepare promise protect provide reach receive remember repeat report return search share shine sing sleep smile
solve speak spend start stay study supply support teach throw touch train trust understand visit wait walk watch wonder
able active basic brave calm careful certain clear clever common curious daily deep direct eager easy exact fair famous
fresh happy heavy honest huge kind likely lively local modern narrow natural normal perfect plain polite proud quick
rare ready recent rich rough round safe serious sharp short smooth soft solid special steady strange strong sudden sweet
tall thick thin tiny useful usual warm wide wild wise young always almost already away better enough ever forward later
maybe often once perhaps quite rather sometimes soon together tomorrow tonight usually yesterday
`
  .trim()
  .split(/\s+/)
  .filter((word, i, all) => all.indexOf(word) === i);
