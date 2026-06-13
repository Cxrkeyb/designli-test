import * as bcrypt from 'bcryptjs';
import dataSource from './config/data-source';
import { UserOrmEntity } from './users/infrastructure/persistence/user.orm-entity';

/**
 * Seed idempotente: crea un usuario demo si no existe.
 * Credenciales: demo@designli.co / password123
 */
async function seed() {
  await dataSource.initialize();
  try {
    await dataSource.runMigrations();

    const userRepo = dataSource.getRepository(UserOrmEntity);
    const email = 'demo@designli.co';
    const existing = await userRepo.findOne({ where: { email } });

    if (existing) {
      console.log(`Seed: el usuario ${email} ya existe, se omite.`);
      return;
    }

    const user = userRepo.create({
      email,
      name: 'Demo User',
      passwordHash: await bcrypt.hash('password123', 10),
    });
    await userRepo.save(user);
    console.log(`Seed: usuario demo creado -> ${email} / password123`);
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((err) => {
  console.error('Seed falló:', err);
  process.exit(1);
});
