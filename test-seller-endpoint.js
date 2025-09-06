async function run() {
  try {
    const listRes = await fetch('http://localhost:3001/api/seller/list');
    const list = await listRes.json();
    console.log('List ok:', list.success, 'count:', list.sellers?.length);
    const id = (list.sellers && list.sellers[0]?.id) || process.argv[2];
    if (!id) {
      console.log('No seller id');
      return;
    }
    console.log('Testing id:', id);
    const sellerRes = await fetch(`http://localhost:3001/api/seller/${id}`);
    const text = await sellerRes.text();
    console.log('Status:', sellerRes.status);
    console.log(text);
  } catch (e) {
    console.error('Error:', e.message);
  }
}
run();













