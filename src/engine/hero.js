export default function initHero(ctx) {
const { CONFIG, $, $$, esc, reduce, lenis, LOGO, num, fmt, openFlow } = ctx;
/* ===== Cinematic hero: background, rotating planet, orbital rings, floating tech icons =====
   Pure canvas + SVG, no extra libraries. Colors come from the site palette (red #e5192b, black, white).
   Edit RINGS / ICON_PLACEMENT below to change the orbit layout. */
(()=>{
"use strict";
const hero=document.getElementById("home");
if(!hero)return;
const $=(s,r=hero)=>r.querySelector(s);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU=Math.PI*2,D2R=Math.PI/180;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

/* ---------- data (generated: Natural Earth land mask + Simple Icons paths) ---------- */
const MASK="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPCf//8HAAAAAAAAAAAAAAAAyPzz//8A4AAAAAADAAAAAACAlAnw//8AAAAAB4AfAAAAAADAAywA/P8AAABgAP4fAAEAAQIAPvYH+H8AAABguP//7x8A4P//K9wc+B8AgH+g1///////z////z98+AMC4L/8////////AP///684+AAB8P7///////9/wP///wMGcAAAfP7//////38fgAf+/wd+AAAAfP7//////wEBAAH4/x9+AABAKP//////f8ABAADw/3//AQCw+P///////8AAAADg////AwDA/////////wAAAADA//8vBwDA/////////wAAAADA//8/AACA/6/v////fwAAAADA//8PAACA1wf3////PwIAAADA//8HAADwYW/P////DwEAAACA//8DAADwQPnP//9/BAEAAACA//8DAAAAD+D/////yAAAAAAA/v8BAADgD8D/////IAAAAAAA+n8AAADwf9f/////AQAAAAAA/IMAAADw///3////AQAAAAAA8IEAAAD8/7/P////AAAAAAAA4AEAAAD8/79/+P9/AQAAAAAAwBEAAAD+/3//8OcHAAAAAAAAwBsYAAD8/39/4MMLAAAAAAAAAB4AAAD+//8e4IEHAQAAAAAAAHAAAAD+//8HwIAPAwAAAAAAAAAUAAD8//8JwIAGAAAAAAAAAID+AAD4//8PAIAABAAAAAAAAAD+AQDw/f8PAAEBAAAAAAAAAAD+DwAA8P8HAIBhAAAAAAAAAAD/DwAA8P8DAABzAAAAAAAAAAD/PwAA8P8BAABzMQAAAAAAAAD//wEA8P8AAAACwQMAAAAAAAD//wMA4P8AAAAEgAcAAAAAAAD//wMA4P8AAACABQEAAAAAAAD+/wEA4P8AAAAAAAAAAAAAAAD+/wAA4P8IAAAAMAAAAAAAAAD4/wAA4P8MAAAAfgIAAAAAAADw/wAA4D8MAAAA/gcAAAAAAADw/wAA4D8GAADA/w8AAAAAAADwPwAAwD8GAADg/w8AAAAAAADwHwAAwB8AAADg/x8AAAAAAAD4DwAAgB8AAADA/x8AAAAAAAD4DwAAgA8AAADA/x8AAAAAAAD4BwAAgAMAAADAwx8AAAAAAAD4AQAAAAAAAAAAAA8AAAAAAAD4AAAAAAAAAAAAAARAAAAAAAA8AAAAAAAAAAAAAAQgAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAMAQAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAABAAAAAAABgAAAiAAAAAAAAAAAgAAAAACD+j////x8AAAAAAAB8AACg////5/////8PAACAgP/9AAD+//////////8HAMD///8PAMD///////////8BgPz///8BcPz///////////8HAPz///8fAP7///////////8AAPj///////////////////8P////////////////////////////////////////////////";
const ICONS={"react":{"p":"M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z","h":"61DAFB","t":"React"},"flutter":{"p":"M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z","h":"54C5F8","t":"Flutter"},"javascript":{"p":"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z","h":"F7DF1E","t":"JavaScript"},"typescript":{"p":"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z","h":"3178C6","t":"TypeScript"},"python":{"p":"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088","h":"4B9BD6","t":"Python"},"nodedotjs":{"p":"M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z","h":"5FA04E","t":"Node.js"},"firebase":{"p":"M19.455 8.369c-.538-.748-1.778-2.285-3.681-4.569-.826-.991-1.535-1.832-1.884-2.245a146 146 0 0 0-.488-.576l-.207-.245-.113-.133-.022-.032-.01-.005L12.57 0l-.609.488c-1.555 1.246-2.828 2.851-3.681 4.64-.523 1.064-.864 2.105-1.043 3.176-.047.241-.088.489-.121.738-.209-.017-.421-.028-.632-.033-.018-.001-.035-.002-.059-.003a7.46 7.46 0 0 0-2.28.274l-.317.089-.163.286c-.765 1.342-1.198 2.869-1.252 4.416-.07 2.01.477 3.954 1.583 5.625 1.082 1.633 2.61 2.882 4.42 3.611l.236.095.071.025.003-.001a9.59 9.59 0 0 0 2.941.568q.171.006.342.006c1.273 0 2.513-.249 3.69-.742l.008.004.313-.145a9.63 9.63 0 0 0 3.927-3.335c1.01-1.49 1.577-3.234 1.641-5.042.075-2.161-.643-4.304-2.133-6.371m-7.083 6.695c.328 1.244.264 2.44-.191 3.558-1.135-1.12-1.967-2.352-2.475-3.665-.543-1.404-.87-2.74-.974-3.975.48.157.922.366 1.315.622 1.132.737 1.914 1.902 2.325 3.461zm.207 6.022c.482.368.99.712 1.513 1.028-.771.21-1.565.302-2.369.273a8 8 0 0 1-.373-.022c.458-.394.869-.823 1.228-1.279zm1.347-6.431c-.516-1.957-1.527-3.437-3.002-4.398-.647-.421-1.385-.741-2.194-.95.011-.134.026-.268.043-.4.014-.113.03-.216.046-.313.133-.689.332-1.37.589-2.025.099-.25.206-.499.321-.74l.004-.008c.177-.358.376-.719.61-1.105l.092-.152-.003-.001c.544-.851 1.197-1.627 1.942-2.311l.288.341c.672.796 1.304 1.548 1.878 2.237 1.291 1.549 2.966 3.583 3.612 4.48 1.277 1.771 1.893 3.579 1.83 5.375-.049 1.395-.461 2.755-1.195 3.933-.694 1.116-1.661 2.05-2.8 2.708-.636-.318-1.559-.839-2.539-1.599.79-1.575.952-3.28.479-5.072zm-2.575 5.397c-.725.939-1.587 1.55-2.09 1.856-.081-.029-.163-.06-.243-.093l-.065-.026c-1.49-.616-2.747-1.656-3.635-3.01-.907-1.384-1.356-2.993-1.298-4.653.041-1.19.338-2.327.882-3.379.316-.07.638-.114.96-.131l.084-.002c.162-.003.324-.003.478 0 .227.011.454.035.677.07.073 1.513.445 3.145 1.105 4.852.637 1.644 1.694 3.162 3.144 4.515z","h":"FFB300","t":"Firebase"},"tailwindcss":{"p":"M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z","h":"06B6D4","t":"Tailwind CSS"},"mongodb":{"p":"M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z","h":"47A248","t":"MongoDB"},"git":{"p":"M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z","h":"F03C2E","t":"Git"}};
/* which ring each icon rides on, and where on that ring it starts (0..1) */
const ICON_PLACEMENT=[
 ["react",0,0],["nodedotjs",0,.36],["flutter",0,.69],
 ["javascript",1,.1],["python",1,.35],["typescript",1,.6],["firebase",1,.85]];
/* r = radius (share of scene), a = tilt of the ring plane (deg), roll = rotation (deg), sp = speed (rad/s) */
const RINGS=[
 {r:.380,a:23,roll:-15,w:1.4,sp:.28},
 {r:.455,a:19,roll:9,  w:1.1,sp:-.22}];
const PR=.31; /* planet radius, share of scene */
const PIN={lat:-1.94*D2R,lon:29.87*D2R}; /* Rwanda */

/* ---------- 1. background: mountains + flowing wave lines ---------- */
{
 const ridge=(base,amp,off,f1,f2)=>{let d="M0 320";for(let x=0;x<=1600;x+=16){const h=(1-Math.abs(Math.sin(x*f1+off)))*.6+(1-Math.abs(Math.sin(x*f2+off*2.3)))*.3+rnd()*.1;d+=`L${x} ${(base-amp*h).toFixed(1)}`}return d+"L1600 320Z"};
 const m=$(".mtn");
 if(m)m.innerHTML=`<path class="far" d="${ridge(215,165,1.3,.0105,.027)}"/><path class="mid" d="${ridge(288,112,4.1,.016,.041)}"/>`;
 const WAVES=[
  {y:150,a:[34,14],k:[2,5],ph:[0,1.2],dur:46,rev:0,w:1.6,o:.55},
  {y:168,a:[22,10],k:[3,6],ph:[2.5,2],dur:38,rev:0,w:1,o:.5},
  {y:196,a:[18,8],k:[3,7],ph:[4,1],dur:54,rev:0,w:1.4,o:.42}];
 const wv=$(".waves");
 if(wv)wv.innerHTML=WAVES.map(w=>{let d="";for(let x=0;x<=3200;x+=8){const y=w.y+w.a[0]*Math.sin(TAU*w.k[0]*x/1600+w.ph[0])+w.a[1]*Math.sin(TAU*w.k[1]*x/1600+w.ph[1]);d+=(x?"L":"M")+x+" "+y.toFixed(1)}
  return`<svg viewBox="0 0 3200 240" preserveAspectRatio="none" style="--d:${w.dur}s;--dir:${w.rev?"reverse":"normal"};--o:${w.o}"><path d="${d}" stroke-width="${w.w}"/></svg>`}).join("");
}

/* ---------- 2. floating particles over the whole hero ---------- */
const pc=$(".hpart"),px=pc&&pc.getContext("2d");
let parts=[],PW=0,PH=0;
function sizeParticles(){
 if(!pc)return;
 const dp=Math.min(Math.min(devicePixelRatio||1,1.25),1.5);PW=hero.clientWidth;PH=hero.clientHeight;
 pc.width=PW*dp;pc.height=PH*dp;px.setTransform(dp,0,0,dp,0,0);
 const n=Math.max(16,Math.min(44,Math.round(PW*PH/42000)));
 parts=Array.from({length:n},()=>({x:rnd()*PW,y:rnd()*PH,r:.6+rnd()*1.7,vy:5+rnd()*16,vx:(rnd()-.5)*6,tw:.6+rnd()*1.6,ph:rnd()*TAU,w:rnd()<.3}))}
function drawParticles(dt,t){
 if(!px)return;
 px.clearRect(0,0,PW,PH);
 for(const p of parts){
  p.y-=p.vy*dt;p.x+=p.vx*dt+Math.sin(t*.4+p.ph)*.12;
  if(p.y<-4){p.y=PH+4;p.x=rnd()*PW}if(p.x<-4)p.x=PW+4;if(p.x>PW+4)p.x=-4;
  const a=.22+.5*(.5+.5*Math.sin(t*p.tw+p.ph));
  px.fillStyle=`rgba(${p.w?"255,255,255":"255,92,106"},${(a*.16).toFixed(3)})`;px.beginPath();px.arc(p.x,p.y,p.r*3.2,0,TAU);px.fill();
  px.fillStyle=`rgba(${p.w?"255,255,255":"255,92,106"},${a.toFixed(3)})`;px.beginPath();px.arc(p.x,p.y,p.r,0,TAU);px.fill()}}

/* ---------- 3. scene: planet + rings + icons ---------- */
const sb=$(".sb"),sf=$(".sf");
if(!sb||!sf){sizeParticles();drawParticles(0,0);return}
const cb=$("canvas",sb),cf=$("canvas",sf),xb=cb.getContext("2d"),xf=cf.getContext("2d");
const icb=$(".ics",sb),icf=$(".ics",sf);
let LT=false,S=0,dp=1,ISZ=48,gAtm,gBody,gShade,gRim;

/* land mask -> 3D unit vectors on a sphere */
const COLS=144,ROWS=72,NN=COLS*ROWS,bin=atob(MASK);
const GX=new Float32Array(NN),GY=new Float32Array(NN),GZ=new Float32Array(NN),landIdx=[],seaIdx=[];
for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){
 const k=j*COLS+i,lat=(90-1.25-j*2.5)*D2R,lon=(-180+1.25+i*2.5)*D2R;
 GX[k]=Math.cos(lat)*Math.sin(lon);GY[k]=Math.sin(lat);GZ[k]=Math.cos(lat)*Math.cos(lon);
 if((bin.charCodeAt(k>>3)>>(k&7))&1)landIdx.push(k);else if(!((i+j)&1))seaIdx.push(k)}
const pinV=[Math.cos(PIN.lat)*Math.sin(PIN.lon),Math.sin(PIN.lat),Math.cos(PIN.lat)*Math.cos(PIN.lon)];
const LX=-.45,LY=.55,LZ=.7,TILT=-.38;

/* icons */
const ic=ICON_PLACEMENT.filter(([n])=>ICONS[n]).map(([n,ring,ph],i)=>{
 const d=ICONS[n],el=document.createElement("div");
 el.className="tk";el.title=d.t;
 el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#${d.h}" d="${d.p}"/></svg>`;
 icb.appendChild(el);
 return{el,ring,th:ph*TAU,front:false,bob:rnd()*TAU,bs:.9+rnd()*.7,rs:.6+rnd()*.8,rot:(rnd()-.5)*16}});

function build(){
 S=sb.offsetWidth;if(!S)return;
 dp=Math.min(Math.min(devicePixelRatio||1,1.25),1.75);
 for(const c of[cb,cf]){c.width=c.height=Math.round(S*dp)}
 const c=S/2,R=S*PR;
 gAtm=xb.createRadialGradient(c,c,R*.9,c,c,R*1.6);
 gAtm.addColorStop(0,"rgba(229,25,43,.5)");gAtm.addColorStop(.35,"rgba(229,25,43,.18)");gAtm.addColorStop(1,"rgba(229,25,43,0)");
 gBody=xb.createRadialGradient(c-R*.35,c-R*.4,R*.05,c,c,R);
 gBody.addColorStop(0,"#3a1219");gBody.addColorStop(.55,"#1d0b0f");gBody.addColorStop(1,"#0a0506");
 gShade=xb.createRadialGradient(c-R*.38,c-R*.42,R*.15,c+R*.1,c+R*.1,R*1.08);
 gShade.addColorStop(0,"rgba(0,0,0,0)");gShade.addColorStop(.6,"rgba(0,0,0,.12)");gShade.addColorStop(1,"rgba(0,0,0,.6)");
 gRim=xb.createRadialGradient(c,c,R*.78,c,c,R);
 gRim.addColorStop(0,"rgba(229,25,43,0)");gRim.addColorStop(1,"rgba(255,92,106,.42)");
 ISZ=Math.max(36,Math.round(S*.056));
 for(const o of ic){o.el.style.width=o.el.style.height=ISZ+"px";o.el.style.borderRadius=Math.round(ISZ*.3)+"px"}
 sizeParticles();
}

/* pointer influence (smoothed) */
let tx=0,ty=0,sx=0,sy=0;
if(!reduce&&matchMedia("(hover:hover)").matches)addEventListener("pointermove",e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;hero.style.setProperty("--px",tx.toFixed(3))},{passive:true});

const rs=RINGS.map(()=>({}));
const STEPS=90,CT=Array.from({length:STEPS+1},(_,i)=>Math.cos(i/STEPS*Math.PI)),ST=Array.from({length:STEPS+1},(_,i)=>Math.sin(i/STEPS*Math.PI));
function prep(){
 RINGS.forEach((r,i)=>{const o=rs[i],al=(r.a+sy*10)*D2R,ro=(r.roll+sx*8)*D2R;o.R=r.r*S;o.sa=Math.sin(al);o.ca=Math.cos(al);o.sr=Math.sin(ro);o.cr=Math.cos(ro)})}
/* point on ring i at angle th -> [x,y,z(depth)] relative to scene centre */
function rp(i,th){
 const o=rs[i],x0=o.R*Math.cos(th),z0=o.R*Math.sin(th),y1=z0*o.sa,z1=z0*o.ca,p=1+z1/(S*2.4);
 return[(x0*o.cr-y1*o.sr)*p,(x0*o.sr+y1*o.cr)*p,z1]}

function halfPath(x,i,front){
 const o=rs[i],c=S/2,sg=front?1:-1;x.beginPath();
 for(let k=0;k<=STEPS;k++){
  const x0=o.R*CT[k],z0=o.R*ST[k]*sg,y1=z0*o.sa,z1=z0*o.ca,p=1+z1/(S*2.4);
  const X=c+(x0*o.cr-y1*o.sr)*p,Y=c+(x0*o.sr+y1*o.cr)*p;k?x.lineTo(X,Y):x.moveTo(X,Y)}}

function drawRings(t){
 const c=S/2,u=S/840;
 RINGS.forEach((r,i)=>{
  for(const front of[false,true]){
   const x=front?xf:xb;halfPath(x,i,front);
   x.lineCap="round";x.setLineDash([]);
   x.strokeStyle=front?"rgba(229,25,43,.16)":"rgba(229,25,43,.09)";x.lineWidth=r.w*7*u;x.stroke();
   x.strokeStyle=front?"rgba(255,96,110,.78)":"rgba(255,96,110,.34)";x.lineWidth=r.w*u*1.2;x.stroke()}
  /* ring dust: tiny dots that travel with the ring */
  for(let k=0;k<46;k++){
   const th=k/46*TAU+((k*37)%11)*.05+t*r.sp*.55,[X,Y,Z]=rp(i,th),x=Z>=0?xf:xb,s=(.5+((k*13)%7)/7*1.3)*u*(Z>=0?1.3:1);
   x.globalAlpha=Z>=0?.8:.4;x.fillStyle=LT?"#e5192b":k%5?"#ffb3ba":"#fff";x.beginPath();x.arc(c+X,c+Y,s,0,TAU);x.fill()}
  x_reset();
  /* comets: bright head with a fading tail */
  for(let n=0;n<2;n++){
   const dir=Math.sign(r.sp),head=(t*Math.abs(r.sp)*2.4+n*Math.PI)*dir,N=30,dl=.05*dir;
   let prev=rp(i,head);
   for(let k=1;k<=N;k++){
    const cur=rp(i,head-k*dl),f=1-k/N,x=(prev[2]+cur[2])>=0?xf:xb;
    x.strokeStyle=`rgba(${LT?"229,25,43":"255,190,196"},${(Math.pow(f,1.6)*.95).toFixed(3)})`;x.lineWidth=r.w*u*(.6+2.6*f);x.lineCap="round";
    x.beginPath();x.moveTo(c+prev[0],c+prev[1]);x.lineTo(c+cur[0],c+cur[1]);x.stroke();prev=cur}
   const h=rp(i,head),x=h[2]>=0?xf:xb;
   x.fillStyle="rgba(229,25,43,.28)";x.beginPath();x.arc(c+h[0],c+h[1],9*u,0,TAU);x.fill();
   x.fillStyle="#fff";x.beginPath();x.arc(c+h[0],c+h[1],2.6*u,0,TAU);x.fill()}
 })}
function x_reset(){xb.globalAlpha=1;xf.globalAlpha=1}

function drawGlobe(t){
 const x=xb,c=S/2,R=S*PR,u=S/840,th=-PIN.lon+t*.09,cT=Math.cos(th),sT=Math.sin(th),cP=Math.cos(TILT),sP=Math.sin(TILT);
 x.fillStyle=LT?(g=>(g.addColorStop(0,"#ffffff"),g.addColorStop(.6,"#f7f5f2"),g.addColorStop(1,"#e4e0da"),g))(xb.createRadialGradient(c-R*.35,c-R*.4,R*.05,c,c,R)):gBody;x.beginPath();x.arc(c,c,R,0,TAU);x.fill();
 const ds=R*.0145;
 for(const pass of[0,1]){
  const list=pass?landIdx:seaIdx;x.fillStyle=pass?(LT?"#e5192b":"#ff5766"):(LT?"#d9a3a8":"#b81c2b");
  for(let n=0;n<list.length;n++){
   const k=list[n],x0=GX[k],y0=GY[k],z0=GZ[k],z=-x0*sT+z0*cT;if(z<.04)continue;
   const xr=x0*cT+z0*sT,X=xr*cP-y0*sP,Y=xr*sP+y0*cP,l=Math.max(0,X*LX+Y*LY+z*LZ),sz=ds*(pass?1.3:.7)*(.5+.5*z);
   x.globalAlpha=pass?.42+.58*l:.12+.3*l;x.fillRect(c+X*R-sz/2,c-Y*R-sz/2,sz,sz)}}
 x.globalAlpha=1;
 x.fillStyle=LT?(g=>(g.addColorStop(0,"rgba(255,255,255,0)"),g.addColorStop(.6,"rgba(120,110,100,.04)"),g.addColorStop(1,"rgba(120,110,100,.28)"),g))(xb.createRadialGradient(c-R*.38,c-R*.42,R*.15,c+R*.1,c+R*.1,R*1.08)):gShade;x.beginPath();x.arc(c,c,R,0,TAU);x.fill();
 x.fillStyle=gRim;x.beginPath();x.arc(c,c,R,0,TAU);x.fill();
 x.strokeStyle="rgba(255,96,110,.5)";x.lineWidth=1.2;x.beginPath();x.arc(c,c,R-.5,0,TAU);x.stroke();
 /* Rwanda pin */
 const z=-pinV[0]*sT+pinV[2]*cT;
 if(z>.12){
  const xr=pinV[0]*cT+pinV[2]*sT,X=xr*cP-pinV[1]*sP,Y=xr*sP+pinV[1]*cP,px_=c+X*R,py=c-Y*R,ph=(t*.9)%1;
  x.fillStyle=`rgba(255,255,255,${(.7*(1-ph)*z).toFixed(3)})`;x.beginPath();x.arc(px_,py,Math.max(0,(3+ph*20)*u),0,TAU);x.fill();
  x.fillStyle="rgba(229,25,43,.55)";x.beginPath();x.arc(px_,py,7*u,0,TAU);x.fill();
  x.fillStyle="#fff";x.beginPath();x.arc(px_,py,3*u,0,TAU);x.fill()}
}

function placeIcons(t){
 const c=S/2,R=S*PR,h=ISZ/2;
 for(const o of ic){
  const r=RINGS[o.ring],[X,Y,Z]=rp(o.ring,o.th+t*r.sp),zn=Z/rs[o.ring].R,front=Z>=0;
  const bob=Math.sin(t*o.bs+o.bob)*S*.006,sc=.82+.3*(zn+1)/2;
  let op=front?1:.62;
  if(!front){const d=Math.hypot(X,Y);if(d<R*1.12)op*=Math.max(0,(d-R*.9)/(R*.22))}
  if(front!==o.front){o.front=front;(front?icf:icb).appendChild(o.el)}
  o.el.style.opacity=op.toFixed(3);
  o.el.style.transform=`translate(${(c+X-h).toFixed(1)}px,${(c+Y+bob-h).toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${(Math.sin(t*o.rs+o.bob)*o.rot).toFixed(1)}deg)`}}

function draw(t){
 if(!S)return;
 LT=document.documentElement.dataset.theme==="light";sx+=(tx-sx)*.05;sy+=(ty-sy)*.05;
 for(const x of[xb,xf]){x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,S,S);x.globalAlpha=1}
 xb.fillStyle=gAtm;xb.fillRect(0,0,S,S);
 prep();drawRings(t);drawGlobe(t);placeIcons(t)}

/* ---------- loop ---------- */
let T=0,last=0,run=false,seen=true;
function loop(ts){
 if(!run)return;
 if(innerWidth<821&&ts-last<31){requestAnimationFrame(loop);return}
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;T+=dt;
 draw(T);drawParticles(dt,T);requestAnimationFrame(loop)}
function start(){if(run||reduce)return;run=true;last=performance.now();requestAnimationFrame(loop)}
const sync=()=>seen&&!document.hidden?start():(run=false);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()}).observe(hero);
document.addEventListener("visibilitychange",sync);
let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{build();reduce&&(draw(2.2),drawParticles(0,2.2))},120)});
new ResizeObserver(()=>{if(sb.offsetWidth!==S){build();reduce&&(draw(2.2),drawParticles(0,2.2))}}).observe(sb);
build();
if(reduce){draw(2.2);drawParticles(0,2.2)}else{draw(0);start()}
})();

}
