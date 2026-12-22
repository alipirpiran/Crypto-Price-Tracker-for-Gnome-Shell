import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import Gio from 'gi://Gio';
import * as Config from 'resource:///org/gnome/shell/misc/config.js';

let coingecko_data = null;

let _get_coingecko_data = async (Me) => {
  if (coingecko_data) return coingecko_data;

  //TODO update json file, if one coin not found. get from https://api.coingecko.com/api/v3/coins/list
  const file = Gio.File.new_for_path(Me.path + '/assets/coingecko.json');
  const [, contents, etag] = await new Promise((resolve, reject) => {
    file.load_contents_async(null, (file_, result) => {
      try {
        resolve(file.load_contents_finish(result));
      } catch (e) {
        reject(e);
      }
    });
  });

  let contentsString = '';
  if (+Config.PACKAGE_VERSION >= 41) {
    const decoder = new TextDecoder('utf-8');
    contentsString = decoder.decode(contents);
  }

  coingecko_data = JSON.parse(contentsString);
  return coingecko_data;
};

// Many symbols are shared by several Coingecko entries (bridged, pegged or
// unrelated tokens), and the first match in assets/coingecko.json is often not
// the coin people mean: "ETH" resolves to a bridged opBNB token, "XLM" to a
// meme token. Common symbols map straight to their canonical coin id.
const CANONICAL_COINGECKO_IDS = {
  btc: 'bitcoin',
  eth: 'ethereum',
  usdt: 'tether',
  usdc: 'usd-coin',
  bnb: 'binancecoin',
  xrp: 'ripple',
  doge: 'dogecoin',
  ada: 'cardano',
  ltc: 'litecoin',
  dot: 'polkadot',
  bch: 'bitcoin-cash',
  xlm: 'stellar',
  avax: 'avalanche-2',
  ton: 'the-open-network',
  xno: 'nano',
  // Nano's ticker was NANO until 2021; the 'nano' symbol now belongs to an
  // unrelated token, so keep the old ticker pointing at Nano as well.
  nano: 'nano',
};

export let coingecko_symbol_to_id = async (symbol, Me) => {
  const canonical = CANONICAL_COINGECKO_IDS[symbol.toLowerCase()];
  if (canonical) return canonical;

  try {
    const data = await _get_coingecko_data(Me);
    for (const item of data) {
      if (item['symbol'].toLowerCase() === symbol.toLowerCase())
        return item['id'];
    }
  } catch (error) {
    console.log(error);
  }
};

export let getHeight = (vboxHeight) => {
  const ratio = 0.4;
  const monitor = global.display.get_primary_monitor();
  const workAreaHeight =
    Main.layoutManager.getWorkAreaForMonitor(monitor).height;
  const maxHeight = ratio * workAreaHeight;

  return Math.min(vboxHeight, maxHeight);
};

export let createUUID = () => {
  let dt = new Date().getTime();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    let r = (dt + Math.random() * 16) % 16 | 0;
    dt = Math.floor(dt / 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
};

export let destroy = () => {
  coingecko_data = null;
};
