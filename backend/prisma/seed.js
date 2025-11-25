const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

const divisions = [
  { "division": "Dhaka", "districts": ["Dhaka", "Gazipur", "Narayanganj", "Madaripur", "Manikganj"] },
  { "division": "Chittagong", "districts": ["Chittagong", "Cox's Bazar", "Feni"] },
  { "division": "Rajshahi", "districts": ["Rajshahi", "Natore", "Nawabganj"] }
];

async function main(){
  const pass = await bcrypt.hash('admin123', 10);
  let a = await prisma.user.upsert({
    where: { email: 'admin@local' },
    update: {},
    create: { email: 'admin@local', passwordHash: pass, phone: '+8801000000000', role: 'admin', name: 'Administrator' }
  });
  console.log('admin user created:', a.email);

  // create a simple 'divisions' table as json store (note: for simplicity we store JSON in a simple file)
  const fs = require('fs');
  const path = require('path');
  fs.writeFileSync(path.join(__dirname, 'divisions.json'), JSON.stringify(divisions, null, 2));
  console.log('divisions seed saved to divisions.json');
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
