const getDbConfig = ({ serveripaddress, serverusername, serverpassword, serverdatabasename }) => {
    if (!serveripaddress || !serverusername || !serverpassword || !serverdatabasename) {
      throw new Error('All database credentials are required');
    }
    return {
      user: serverusername,
      password: serverpassword,
      server: serveripaddress,
      database: serverdatabasename,
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
      connectionTimeout: 30000,
      requestTimeout: 60000,
    };
  };
module.exports = getDbConfig;
