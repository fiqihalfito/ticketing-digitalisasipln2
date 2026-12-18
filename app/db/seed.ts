import { eq, sql } from "drizzle-orm";
import { db } from "./index";
import {
  authAccountsTable,
  authUsersTable,
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  notificationsTable,
  orgDepartementsTable,
  orgOrganizationsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamLeadersTable,
  orgTeamMembersTable,
  orgTeamsTable,
  ticketActivitiesTable,
  ticketAssignmentsTable,
  ticketChatsTable,
  ticketsTable,
} from "./schema";
import { hashPassword } from "../lib/password.server";

const IDS = {
  org: {
    plnIconPlus: "01a063fa-e4a6-703e-8ecf-7da7cb01ce2c",
    plnPusat: "01a063fa-e4a6-703e-8ecf-8003d9a19f78",
    external: "01a063fa-e4a6-703e-8ecf-8432c1a6eceb",
  },
  user: {
    superAdmin: "01a08d95-1300-7000-8000-000000000001",
    hermawan: "01a08d95-136a-73a1-9085-786c189873ab",
    fulanVp: "01a08d95-13b0-762c-a824-584906ef8548",
    yora: "01a08d95-13e6-79d9-8e07-194fa0f4d19a",
    christland: "01a08d95-141c-7bff-86b6-22ef2d14972a",
    andrian: "01a08d95-1452-7b0e-827c-62500229a3f1",
    arief: "01a08d95-1488-75bc-938e-9d343f1816fe",
    fiqih: "01a08d95-14bd-7363-add4-0d5bb590a383",
    vickya: "01a08d95-14f2-7cfb-93e0-4943ee3849a9",
    herri: "01a08d95-1528-7bdb-8d2f-0058cf681424",
    dbaAaaK1: "01a08d95-155d-7b06-a8cc-55c89c5cca0c",
    dbaBbbK1: "01a08d95-15a0-75ab-9cb8-fcc9be1d721f",
    devopsAaaK1: "01a08d95-15d7-7c2c-a013-116b7d67a0a3",
    devopsBbbK1: "01a08d95-160c-73f0-afa3-41432b23a126",
    dbaAaaK2: "01a08d95-1641-7407-a5de-eeeac8ab6d42",
    dbaBbbK2: "01a08d95-1675-78a1-900e-278ef0d89815",
    devopsAaaK2: "01a08d95-16b3-7d4c-9fa3-0f7ae1a8bb2e",
    devopsBbbK2: "01a08d95-16e8-7493-a027-462e149249b7",
    dbaAaaK3: "01a08d95-171c-7e16-8175-6adc43499338",
    dbaBbbK3: "01a08d95-175a-7e9b-869e-c900a83d9af8",
    devopsAaaK3: "01a08d95-178f-7159-981e-6c8d65438174",
    devopsBbbK3: "01a08d95-17c3-74fa-8836-1c1c0d91515e",
    atasanQonita: "01a08d95-1804-773a-bd31-f96973ceebae",
    qonitaSupport: "01a08d95-183a-7a1b-8c76-38e1bb239b3c",
    aaaSupport: "01a08d95-1873-78c9-86b6-289e0eebc295",
    bbbSupport: "01a08d95-18aa-799c-ae11-7a6e71911df6",
  },
  dept: {
    digitalisasi2: "01a063fa-e4a6-703e-8ecf-8b267a3b47e9",
    operasiPln: "01a063fa-e4a6-703e-8ecf-8c3b11ace2fe",
    outsourcing: "01a063fa-e4a6-703e-8ecf-9059fbe14ca8",
  },
  subDept: {
    korporat1: "01a063fa-e4a6-703e-8ecf-94bee3c8e046",
    korporat2: "01a063fa-e4a6-703e-8ecf-9a45c6bd98f7",
    korporat3: "01a063fa-e4a6-703e-8ecf-9c7c57033d89",
    plnOperasi: "01a063fa-e4a6-703e-8ecf-a211240e1881",
  },
  team: {
    seksiOperasional: "01a063fa-e4a6-703e-8ecf-a61c08f5250a",
    seksiPengembangan: "01a063fa-e4a6-703e-8ecf-a8f9d623b606",
    seksiSupportQonita: "01a063fa-e4a6-703e-8ecf-ae7257ac25a9",
  },
  subTeam: {
    dba: "01a063fa-e4a6-703e-8ecf-c37ac34a9664",
    devops: "01a063fa-e4a6-703e-8ecf-c72fd338bf16",
  },
  member: {
    dbaAaaK1: "01a063fa-e4a6-703e-8ecf-d785be58ffaf",
    dbaBbbK1: "01a063fa-e4a6-703e-8ecf-d83566e4c943",
    devopsAaaK1: "01a063fa-e4a6-703e-8ecf-dcc43762ac22",
    devopsBbbK1: "01a063fa-e4a6-703e-8ecf-e2415ab62553",
    dbaAaaK2: "01a063fa-e4a6-703e-8ecf-e45249c9bd8a",
    dbaBbbK2: "01a063fa-e4a6-703e-8ecf-e99dc3a08342",
    devopsAaaK2: "01a063fa-e4a6-703e-8ecf-ec84707a262b",
    devopsBbbK2: "01a063fa-e4a6-703e-8ecf-f09de2306c1d",
    dbaAaaK3: "01a063fa-e4a6-703e-8ecf-f6eccb908735",
    dbaBbbK3: "01a063fa-e4a6-703e-8ecf-f933d38e9d9e",
    devopsAaaK3: "01a063fa-e4a6-703e-8ecf-ffff55754ad1",
    devopsBbbK3: "01a063fa-e4a6-703e-8ed0-03e4d13e0fe8",
    aaaSupport: "01a063fa-e4a6-703e-8ed0-0491a8a66764",
    bbbSupport: "01a063fa-e4a6-703e-8ed0-0ad6138050b5",
  },
  service: {
    ams: "01a063fa-e4a6-703e-8ecf-c9a85f85c35c",
    esppd: "01a063fa-e4a6-703e-8ecf-cce5f1ed59ce",
    plnDaily: "01a063fa-e4a6-703e-8ecf-d2df473f06bb",
  },
  topic: {
    amsPerubahanData: "01a063fa-e4a6-703e-8ed0-0fd44cc78150",
    amsPenambahanUser: "01a063fa-e4a6-703e-8ed0-135d13fdbcf2",
    amsDeployment: "01a063fa-e4a6-703e-8ed0-135d13fdbcf3",
    amsKendala: "01a063fa-e4a6-703e-8ed0-135d13fdbcf4",
    esppdPerubahanData: "01a063fa-e4a6-703e-8ed0-149f3e4c8cfc",
    esppdPenambahanUser: "01a063fa-e4a6-703e-8ed0-1b193bc1f7be",
    esppdKendala: "01a063fa-e4a6-703e-8ed0-1b193bc1f7bf",
    plnDailyPerubahanData: "01a063fa-e4a6-703e-8ed0-1ce0f2d3dd07",
    plnDailyPenambahanUser: "01a063fa-e4a6-703e-8ed0-205dd159ff2e",
    plnDailyDeployment: "01a063fa-e4a6-703e-8ed0-205dd159ff2f",
  },
};

function makeDoc(text: string) {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text }],
      },
    ],
  };
}

export async function runSeed() {
  const defaultPasswordHash = hashPassword("password123");

  const usersSeed = [
    {
      id: IDS.user.superAdmin,
      name: "Administrator Sistem",
      email: "admin@iconpln.co.id",
      role: "admin",
    },
    {
      id: IDS.user.hermawan,
      name: "Hermawan Asmoko",
      email: "hermawan.asmoko@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.fulanVp,
      name: "Fulan VP Lain",
      email: "fulan.vp.lain@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.yora,
      name: "Yora Yunita",
      email: "yora.yunita@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.christland,
      name: "Christland P. Simatupang",
      email: "christland.p.simatupang@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.andrian,
      name: "Andrian",
      email: "andrian@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.arief,
      name: "Arief Man",
      email: "arief.man@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.fiqih,
      name: "Fiqih Alfito",
      email: "fiqih.alfito@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.vickya,
      name: "M. Vickya Ramadhan",
      email: "m.vickya.ramadhan@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.herri,
      name: "Herri",
      email: "herri@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaAaaK1,
      name: "DBA AAA K1",
      email: "dba.aaa.k1@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaBbbK1,
      name: "DBA BBB K1",
      email: "dba.bbb.k1@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsAaaK1,
      name: "Devops AAA K1",
      email: "devops.aaa.k1@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsBbbK1,
      name: "Devops BBB K1",
      email: "devops.bbb.k1@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaAaaK2,
      name: "DBA AAA K2",
      email: "dba.aaa.k2@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaBbbK2,
      name: "DBA BBB K2",
      email: "dba.bbb.k2@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsAaaK2,
      name: "Devops AAA K2",
      email: "devops.aaa.k2@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsBbbK2,
      name: "Devops BBB K2",
      email: "devops.bbb.k2@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaAaaK3,
      name: "DBA AAA K3",
      email: "dba.aaa.k3@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.dbaBbbK3,
      name: "DBA BBB K3",
      email: "dba.bbb.k3@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsAaaK3,
      name: "Devops AAA K3",
      email: "devops.aaa.k3@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.devopsBbbK3,
      name: "Devops BBB K3",
      email: "devops.bbb.k3@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.atasanQonita,
      name: "Atasan Qonita",
      email: "atasan.qonita@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.qonitaSupport,
      name: "Qonita support",
      email: "qonita.support@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.aaaSupport,
      name: "aaa support",
      email: "aaa.support@iconpln.co.id",
      role: "user",
    },
    {
      id: IDS.user.bbbSupport,
      name: "bbb support",
      email: "bbb.support@iconpln.co.id",
      role: "user",
    },
  ];

  await db
    .insert(authUsersTable)
    .values(
      usersSeed.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        emailVerified: true,
        role: u.role,
        banned: false,
      }))
    )
    .onConflictDoNothing();

  for (const u of usersSeed) {
    const existingAcc = await db
      .select({ id: authAccountsTable.id })
      .from(authAccountsTable)
      .where(eq(authAccountsTable.authUserId, u.id))
      .limit(1);
    if (existingAcc.length === 0) {
      await db.insert(authAccountsTable).values({
        authUserId: u.id,
        providerId: "credential",
        providerAccountId: u.id,
        password: defaultPasswordHash,
      });
    }
  }

  await db
    .insert(orgOrganizationsTable)
    .values([
      { orgOrganizationId: IDS.org.plnIconPlus, name: "PLN Icon Plus" },
      { orgOrganizationId: IDS.org.plnPusat, name: "PLN Pusat" },
      { orgOrganizationId: IDS.org.external, name: "Perusahaan External" },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgDepartementsTable)
    .values([
      {
        orgDepartementId: IDS.dept.digitalisasi2,
        orgOrganizationId: IDS.org.plnIconPlus,
        name: "Digitalisasi PLN 2",
        authUserId: IDS.user.hermawan,
      },
      {
        orgDepartementId: IDS.dept.operasiPln,
        orgOrganizationId: IDS.org.plnIconPlus,
        name: "Operasi PLN",
        authUserId: IDS.user.fulanVp,
      },
      {
        orgDepartementId: IDS.dept.outsourcing,
        orgOrganizationId: IDS.org.external,
        name: "Outsourcing etc",
        authUserId: IDS.user.fulanVp,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgSubDepartmentsTable)
    .values([
      {
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "Aplikasi PLN Korporat dan Pelayanan Pelanggan 1",
        orgDepartementId: IDS.dept.digitalisasi2,
        authUserId: IDS.user.christland,
      },
      {
        orgSubDepartmentId: IDS.subDept.korporat2,
        name: "Aplikasi PLN Korporat dan Pelayanan Pelanggan 2",
        orgDepartementId: IDS.dept.digitalisasi2,
        authUserId: IDS.user.arief,
      },
      {
        orgSubDepartmentId: IDS.subDept.korporat3,
        name: "Aplikasi PLN Korporat dan Pelayanan Pelanggan 3",
        orgDepartementId: IDS.dept.digitalisasi2,
        authUserId: IDS.user.andrian,
      },
      {
        orgSubDepartmentId: IDS.subDept.plnOperasi,
        name: "PLN Operasi",
        orgDepartementId: IDS.dept.operasiPln,
        authUserId: IDS.user.atasanQonita,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgTeamsTable)
    .values([
      {
        orgTeamId: IDS.team.seksiOperasional,
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "Seksi Operasional",
      },
      {
        orgTeamId: IDS.team.seksiPengembangan,
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "Seksi Pengembangan",
      },
      {
        orgTeamId: IDS.team.seksiSupportQonita,
        orgSubDepartmentId: IDS.subDept.plnOperasi,
        name: "Seksi Support Qonita",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgSubTeamsTable)
    .values([
      {
        orgSubTeamId: IDS.subTeam.dba,
        orgTeamId: IDS.team.seksiOperasional,
        name: "DBA",
      },
      {
        orgSubTeamId: IDS.subTeam.devops,
        orgTeamId: IDS.team.seksiOperasional,
        name: "DEVOPS",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgTeamLeadersTable)
    .values([
      {
        orgTeamLeaderId: "01a063fa-e4a6-703e-8ecf-b3c3dd74e66d",
        authUserId: IDS.user.fiqih,
        orgTeamId: IDS.team.seksiOperasional,
      },
      {
        orgTeamLeaderId: "01a063fa-e4a6-703e-8ecf-b61b9a844a29",
        authUserId: IDS.user.vickya,
        orgTeamId: IDS.team.seksiOperasional,
      },
      {
        orgTeamLeaderId: "01a063fa-e4a6-703e-8ecf-b996b71fdedd",
        authUserId: IDS.user.herri,
        orgTeamId: IDS.team.seksiOperasional,
      },
      {
        orgTeamLeaderId: "01a063fa-e4a6-703e-8ecf-be64606843e8",
        authUserId: IDS.user.qonitaSupport,
        orgTeamId: IDS.team.seksiSupportQonita,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(orgTeamMembersTable)
    .values([
      {
        orgTeamMemberId: IDS.member.dbaAaaK1,
        authUserId: IDS.user.dbaAaaK1,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.dbaBbbK1,
        authUserId: IDS.user.dbaBbbK1,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsAaaK1,
        authUserId: IDS.user.devopsAaaK1,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsBbbK1,
        authUserId: IDS.user.devopsBbbK1,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.dbaAaaK2,
        authUserId: IDS.user.dbaAaaK2,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.dbaBbbK2,
        authUserId: IDS.user.dbaBbbK2,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsAaaK2,
        authUserId: IDS.user.devopsAaaK2,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsBbbK2,
        authUserId: IDS.user.devopsBbbK2,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.dbaAaaK3,
        authUserId: IDS.user.dbaAaaK3,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.dbaBbbK3,
        authUserId: IDS.user.dbaBbbK3,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsAaaK3,
        authUserId: IDS.user.devopsAaaK3,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.devopsBbbK3,
        authUserId: IDS.user.devopsBbbK3,
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        roleMember: "executioner",
      },
      {
        orgTeamMemberId: IDS.member.aaaSupport,
        authUserId: IDS.user.aaaSupport,
        orgTeamId: IDS.team.seksiSupportQonita,
        orgSubTeamId: null,
        roleMember: "requester",
      },
      {
        orgTeamMemberId: IDS.member.bbbSupport,
        authUserId: IDS.user.bbbSupport,
        orgTeamId: IDS.team.seksiSupportQonita,
        orgSubTeamId: null,
        roleMember: "requester",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(catalogApplicationServicesTable)
    .values([
      {
        catalogApplicationServiceId: IDS.service.ams,
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "AMS",
        description: "Aplikasi Manajemen Surat & Arsip Korporat PLN",
      },
      {
        catalogApplicationServiceId: IDS.service.esppd,
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "ESPPD",
        description: "Sistem Elektronik Surat Perintah Perjalanan Dinas",
      },
      {
        catalogApplicationServiceId: IDS.service.plnDaily,
        orgSubDepartmentId: IDS.subDept.korporat1,
        name: "PLN Daily",
        description: "Portal Aktivitas & Laporan Harian Pegawai PLN",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(catalogHelpTopicsTable)
    .values([
      {
        catalogHelpTopicId: IDS.topic.amsPerubahanData,
        catalogApplicationServiceId: IDS.service.ams,
        title: "Perubahan Data",
        description: "Permintaan koreksi atau pembaruan data master/transaksi pada database AMS",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.amsPenambahanUser,
        catalogApplicationServiceId: IDS.service.ams,
        title: "Penambahan User",
        description: "Registrasi akun atau penyesuaian hak akses pengguna baru AMS",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.amsDeployment,
        catalogApplicationServiceId: IDS.service.ams,
        title: "Deployment Aplikasi",
        description: "Permintaan rilis/deployment patch maupun konfigurasi server AMS",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.amsKendala,
        catalogApplicationServiceId: IDS.service.ams,
        title: "Kendala Operasional",
        description: "Pelaporan gangguan teknis atau error layanan AMS (tanpa approval)",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        requiresApproval: false,
      },
      {
        catalogHelpTopicId: IDS.topic.esppdPerubahanData,
        catalogApplicationServiceId: IDS.service.esppd,
        title: "Perubahan Data",
        description: "Permintaan perbaikan data perjalanan dinas pada ESPPD",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.esppdPenambahanUser,
        catalogApplicationServiceId: IDS.service.esppd,
        title: "Penambahan User",
        description: "Permintaan penambahan atau aktivasi user ESPPD",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.esppdKendala,
        catalogApplicationServiceId: IDS.service.esppd,
        title: "Kendala Operasional",
        description: "Laporan kendala aplikasi atau integrasi ESPPD",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        requiresApproval: false,
      },
      {
        catalogHelpTopicId: IDS.topic.plnDailyPerubahanData,
        catalogApplicationServiceId: IDS.service.plnDaily,
        title: "Perubahan Data",
        description: "Koreksi data absensi/aktivitas harian PLN Daily",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.plnDailyPenambahanUser,
        catalogApplicationServiceId: IDS.service.plnDaily,
        title: "Penambahan User",
        description: "Pendaftaran akun baru dan role unit PLN Daily",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.dba,
        requiresApproval: true,
      },
      {
        catalogHelpTopicId: IDS.topic.plnDailyDeployment,
        catalogApplicationServiceId: IDS.service.plnDaily,
        title: "Deployment Aplikasi",
        description: "Rilis fitur atau restart layanan container PLN Daily",
        orgTeamId: IDS.team.seksiOperasional,
        orgSubTeamId: IDS.subTeam.devops,
        requiresApproval: true,
      },
    ])
    .onConflictDoNothing();

  const existingTickets = await db
    .select({ ticketId: ticketsTable.ticketId })
    .from(ticketsTable)
    .limit(1);

  if (existingTickets.length === 0) {
    const t1Id = "01a08d96-0001-7000-8000-000000000001";
    const t2Id = "01a08d96-0002-7000-8000-000000000002";
    const t3Id = "01a08d96-0003-7000-8000-000000000003";

    await db.execute(sql`SELECT setval('ticket_number_seq', 3, true)`);

    await db.insert(ticketsTable).values([
      {
        ticketId: t1Id,
        seqNumber: 1,
        ticketNumber: "TKT-0001",
        orgTeamMemberId: IDS.member.aaaSupport,
        requesterUserId: IDS.user.aaaSupport,
        catalogHelpTopicId: IDS.topic.amsPerubahanData,
        assignedTeamId: IDS.team.seksiOperasional,
        assignedSubTeamId: IDS.subTeam.dba,
        status: "pending_approval",
        priority: "high",
        title: "Koreksi Nomor Surat AMS Unit Induk Wilayah Jawa Barat",
        description: makeDoc(
          "Mohon bantuannya untuk memperbaiki penomoran surat AMS ID #44129 yang terduplikasi akibat timeout saat sinkronisasi."
        ),
      },
      {
        ticketId: t2Id,
        seqNumber: 2,
        ticketNumber: "TKT-0002",
        orgTeamMemberId: IDS.member.bbbSupport,
        requesterUserId: IDS.user.bbbSupport,
        catalogHelpTopicId: IDS.topic.esppdKendala,
        assignedTeamId: IDS.team.seksiOperasional,
        assignedSubTeamId: IDS.subTeam.devops,
        status: "open",
        priority: "medium",
        title: "Error 502 saat export PDF SPPD batch bulanan",
        description: makeDoc(
          "Saat melakukan export laporan SPPD lebih dari 50 dokumen secara bersamaan, muncul halaman 502 Bad Gateway."
        ),
      },
      {
        ticketId: t3Id,
        seqNumber: 3,
        ticketNumber: "TKT-0003",
        orgTeamMemberId: IDS.member.aaaSupport,
        requesterUserId: IDS.user.aaaSupport,
        catalogHelpTopicId: IDS.topic.plnDailyPenambahanUser,
        assignedTeamId: IDS.team.seksiOperasional,
        assignedSubTeamId: IDS.subTeam.dba,
        status: "in_progress",
        priority: "medium",
        title: "Penambahan 5 Akun Pegawai Baru Unit Pelaksana Bandung",
        description: makeDoc(
          "Terlampir permintaan aktivasi 5 akun pegawai mutasi baru untuk akses modul PLN Daily."
        ),
        approvedByUserId: IDS.user.qonitaSupport,
        approvedAt: new Date(Date.now() - 3600_000 * 5),
      },
    ]);

    await db.insert(ticketAssignmentsTable).values({
      ticketId: t3Id,
      assigneeMemberId: IDS.member.dbaAaaK1,
      assignedByUserId: IDS.user.fiqih,
    });

    await db.insert(ticketChatsTable).values([
      {
        ticketId: t3Id,
        senderUserId: IDS.user.fiqih,
        bodyChat: makeDoc("Mohon dibantu tim DBA untuk eksekusi batch user baru ini."),
        isInternal: true,
      },
      {
        ticketId: t3Id,
        senderUserId: IDS.user.dbaAaaK1,
        orgTeamMemberId: IDS.member.dbaAaaK1,
        bodyChat: makeDoc(
          "Baik Pak, sedang kami proses verifikasi NIP dan insert role ke database PLN Daily."
        ),
        isInternal: false,
      },
    ]);

    await db.insert(ticketActivitiesTable).values([
      {
        ticketId: t1Id,
        actorUserId: IDS.user.aaaSupport,
        action: "created",
        detail: { status: "pending_approval", ticketNumber: "TKT-0001" },
      },
      {
        ticketId: t2Id,
        actorUserId: IDS.user.bbbSupport,
        action: "created",
        detail: { status: "open", ticketNumber: "TKT-0002" },
      },
      {
        ticketId: t3Id,
        actorUserId: IDS.user.aaaSupport,
        action: "created",
        detail: { status: "pending_approval", ticketNumber: "TKT-0003" },
      },
      {
        ticketId: t3Id,
        actorUserId: IDS.user.qonitaSupport,
        action: "approved",
        detail: { from: "pending_approval", to: "open" },
      },
      {
        ticketId: t3Id,
        actorUserId: IDS.user.fiqih,
        action: "assigned",
        detail: { assignees: ["DBA AAA K1"] },
      },
      {
        ticketId: t3Id,
        actorUserId: IDS.user.dbaAaaK1,
        action: "status_changed",
        detail: { from: "open", to: "in_progress" },
      },
    ]);

    await db.insert(notificationsTable).values([
      {
        userId: IDS.user.qonitaSupport,
        ticketId: t1Id,
        type: "approval_requested",
        title: "Persetujuan Tiket TKT-0001",
        message: "aaa support mengajukan tiket Koreksi Nomor Surat AMS Unit Induk Wilayah Jawa Barat",
        linkUrl: `/portal/approvals`,
      },
      {
        userId: IDS.user.fiqih,
        ticketId: t2Id,
        type: "ticket_open",
        title: "Tiket Baru Masuk: TKT-0002",
        message: "Error 502 saat export PDF SPPD batch bulanan (ESPPD - DEVOPS)",
        linkUrl: `/desk/tickets/${t2Id}`,
      },
    ]);
  }
}

if (import.meta.main) {
  runSeed()
    .then(() => {
      console.log("Database seed completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Database seed failed:", err);
      process.exit(1);
    });
}
