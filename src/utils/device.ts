/* eslint-disable @typescript-eslint/no-explicit-any */

declare const chrome: any;

export async function getDeviceId() {
  const data = await chrome.storage.local.get("device_id");

  if (data.device_id) {
    return data.device_id;
  }

  const id = crypto.randomUUID();

  await chrome.storage.local.set({
    device_id: id,
  });

  return id;
}

// export async function getDeviceId() {
//   const key = "device_id";

//   const data = await chrome.storage.local.get(key);

//   if (data[key]) {
//     return data[key];
//   }

//   const id = crypto.randomUUID();

//   await chrome.storage.local.set({
//     [key]: id,
//   });

//   return id;
// }
