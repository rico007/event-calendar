/**
 * Script to update energy_events table with working logo URLs
 * Logo URLs are stored in the focus_area field
 */

const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const { getSupabaseConfig } = require('./supabase-env');
const { url: supabaseUrl, anonKey: supabaseKey } = getSupabaseConfig();

const supabase = createClient(supabaseUrl, supabaseKey);

// Logo URL mappings (event name pattern -> logo URL)
const logoMappings = [
  // The smarter E family of events (Munich, June 2026)
  { pattern: /intersolar.*europe/i, logo: 'https://www.intersolar.de/wc/website/logo' },
  { pattern: /^intersolar$/i, logo: 'https://www.intersolar.de/wc/website/logo' },
  { pattern: /ees.*europe/i, logo: 'https://www.ees-europe.com/wc/website/logo' },
  { pattern: /em-power.*europe/i, logo: 'https://www.em-power.eu/wc/website/logo' },
  { pattern: /em power.*europe/i, logo: 'https://www.em-power.eu/wc/website/logo' },
  { pattern: /power2drive/i, logo: 'https://www.powertodrive.de/wc/website/logo' },
  { pattern: /smarter.*e.*europe/i, logo: 'https://www.thesmartere.de/wc/website/logo' },

  // Major German energy events
  { pattern: /e-world/i, logo: 'https://e-world-essen.com/wp-content/themes/heyst/Img/logo.svg' },
  { pattern: /hannover.*messe/i, logo: 'https://www.hannovermesse.de/files/files/assets/v6.8.2/assets/static/hannovermesse/logo/logo-dark-hannovermesse.svg' },
  { pattern: /windenergy.*hamburg/i, logo: 'https://www.windenergyhamburg.com/fileadmin/_processed_/5/1/csm_we_header-start_neu_02f4d20818.jpg' },

  // Hydrogen events
  { pattern: /hydrogen.*technology.*expo/i, logo: 'https://www.hydrogen-worldexpo.com/wp-content/themes/hydrogen/logo.svg' },
  { pattern: /hydrogen.*dialogue/i, logo: 'https://www.ees-europe.com/wc/website/logo' },
  { pattern: /hydrogen.*fuel.*cell/i, logo: 'https://www.h2fc-fair.com/hfc2026/images/H2FC-logo.png' },
  { pattern: /hydrogen.*summit/i, logo: 'https://www.world-hydrogen-summit.com/wp-content/themes/whs/img/logo.svg' },
  { pattern: /hydrogen.*week/i, logo: 'https://www.world-hydrogen-summit.com/wp-content/themes/whs/img/logo.svg' },
  { pattern: /wasserstoff/i, logo: 'https://www.world-hydrogen-summit.com/wp-content/themes/whs/img/logo.svg' },

  // NEW EVENTS - Wind
  { pattern: /windeurope.*annual/i, logo: 'https://windeurope.org/wp-content/themes/flavor/img/logo-windeurope.svg' },
  { pattern: /fowt.*floating/i, logo: 'https://fowt-conferences.com/wp-content/uploads/2023/06/logo-fowt.png' },
  { pattern: /floating.*offshore.*wind/i, logo: 'https://www.renewableuk.com/images/RenewableUK-logo.svg' },

  // NEW EVENTS - Heat Pump & District Heating
  { pattern: /chillventa/i, logo: 'https://www.chillventa.de/img/chillventa-logo.svg' },
  { pattern: /heat.*pump.*summit/i, logo: 'https://www.hp-summit.de/img/hp-summit-logo.svg' },
  { pattern: /heatexpo/i, logo: 'https://www.heat-expo.de/img/heatexpo-logo.svg' },
  { pattern: /euroheat.*power/i, logo: 'https://www.euroheat.org/wp-content/themes/flavor/img/euroheat-logo.svg' },
  { pattern: /iea.*heat.*pump/i, logo: 'https://hpc2026.org/wp-content/uploads/2024/hpc2026-logo.png' },
  { pattern: /hthp.*symposium/i, logo: 'https://hthp-symposium.org/wp-content/uploads/2023/hthp-logo.png' },

  // NEW EVENTS - Biogas & Biomass
  { pattern: /biogas.*convention/i, logo: 'https://www.biogas.org/logo/fachverband-biogas-logo.svg' },
  { pattern: /eubce|european.*biomass/i, logo: 'https://www.eubce.com/wp-content/uploads/2024/eubce-logo.png' },

  // NEW EVENTS - Carbon Capture
  { pattern: /carbon.*capture.*summit/i, logo: 'https://www.carboncaptureeuropesummit.com/logo.svg' },
  { pattern: /carbon.*capture.*expo/i, logo: 'https://www.carboncapture-expo.com/img/logo.svg' },

  // NEW EVENTS - Smart Grid & Utilities
  { pattern: /future.*utilities/i, logo: 'https://futureofutilities.com/wp-content/themes/fou/logo.svg' },
  { pattern: /futuregrid.*innovation/i, logo: 'https://www.edsoforsmartgrids.eu/logo/edso-logo.svg' },
  { pattern: /future.*grid.*ai.*data/i, logo: 'https://www.fgdc-europe.com/logo.svg' },
  { pattern: /vehicle.*grid/i, logo: 'https://www.vehicle-2-grid.eu/logo/v2g-logo.svg' },

  // NEW EVENTS - General Energy
  { pattern: /greentech.*festival/i, logo: 'https://greentechfestival.com/wp-content/themes/gtf/logo.svg' },
  { pattern: /handelsblatt.*energy|handelsblatt.*energie/i, logo: 'https://www.handelsblatt.com/images/handelsblatt-logo.svg' },

  // NEW EVENTS - Switzerland
  { pattern: /new.*energy.*investor/i, logo: 'https://investorsummit.ch/logo/neis-logo.svg' },
  { pattern: /innovation.*forum.*energy|innovationsforum.*energie/i, logo: 'https://www.innovationsforum-energie.ch/logo.svg' },
  { pattern: /powertage/i, logo: 'https://www.powertage.ch/logo/powertage-logo.svg' },

  // NEW EVENTS - E-Mobility
  { pattern: /electric.*hybrid.*vehicle/i, logo: 'https://www.evtechexpo.eu/img/ev-tech-logo.svg' },

  // Other major events
  { pattern: /husum.*wind/i, logo: 'https://messehusum.de/wp-content/uploads/2023/03/logo-husum-wind.svg' },
  { pattern: /solar.*solutions/i, logo: 'https://www.solarsolutions.nl/wp-content/themes/solarsolutions/assets/images/logo.svg' },
  { pattern: /energy.*storage.*europe/i, logo: 'https://www.ees-europe.com/wc/website/logo' },
  { pattern: /key.*energy.*transition/i, logo: 'https://www.keyenergy.it/img/key-logo.svg' },
  { pattern: /light.*building/i, logo: 'https://light-building.messefrankfurt.com/frankfurt/de/_jcr_content/root/responsivegrid/teaser_latestnews.coreimg.jpeg/1706609428959/light-building-logo-rgb-01.jpeg' },
  { pattern: /ifat/i, logo: 'https://www.ifat.de/en/trade-fair/ifat-munich/application/downloadFiles/IFAT_Logo_RGB_neg.png' },
  { pattern: /all.*energy/i, logo: 'https://www.all-energy.co.uk/en-gb/all-energy-logo.png' },
  { pattern: /enlit.*europe/i, logo: 'https://www.enlit-europe.com/images/enlit-europe-logo.svg' },
  { pattern: /eusew|sustainable.*energy.*week/i, logo: 'https://sustainable-energy-week.ec.europa.eu/themes/custom/eusew_theme/logo.svg' },
  { pattern: /bdew.*kongress/i, logo: 'https://www.bdew.de/media/original_images/BDEW_Logo_pos_RGB.png' },
  { pattern: /bdew/i, logo: 'https://www.bdew.de/media/original_images/BDEW_Logo_pos_RGB.png' },
  { pattern: /zvei/i, logo: 'https://www.zvei.org/fileadmin/user_upload/images/logos/ZVEI_Logo.svg' },
  { pattern: /bwe/i, logo: 'https://www.wind-energie.de/fileadmin/user_upload/images/logos/bwe-logo.svg' },
  { pattern: /dena/i, logo: 'https://www.dena.de/themes/dena/images/logo.svg' },
  { pattern: /vde/i, logo: 'https://www.vde.com/image/1248270/vde-logo.png' },
  { pattern: /dvgw/i, logo: 'https://www.dvgw.de/medien/dvgw/ueber-uns/presse/dvgw-logo.png' },
  { pattern: /set.*hub/i, logo: 'https://sethub.io/wp-content/uploads/2023/01/sethub-logo.svg' },
  { pattern: /treffpunkt.*netze/i, logo: 'https://www.bdew.de/media/original_images/BDEW_Logo_pos_RGB.png' },
  { pattern: /bayerische.*energie/i, logo: 'https://www.bdew.de/media/original_images/BDEW_Logo_pos_RGB.png' },
  { pattern: /isec|sustainable.*energy.*conference/i, logo: 'https://www.aee-intec.at/fileadmin/user_upload/Logos/ISEC_Logo.png' },
  { pattern: /world.*sustainable.*energy/i, logo: 'https://www.wsed.at/fileadmin/user_upload/wsed/images/wsed_logo.png' },
  { pattern: /gsm.*grid.*services/i, logo: 'https://www.ees-europe.com/wc/website/logo' },

  // Generic fallbacks for common keywords
  { pattern: /solar/i, logo: 'https://www.intersolar.de/wc/website/logo' },
  { pattern: /wind/i, logo: 'https://www.windenergyhamburg.com/fileadmin/_processed_/5/1/csm_we_header-start_neu_02f4d20818.jpg' },
  { pattern: /hydrogen|h2/i, logo: 'https://www.world-hydrogen-summit.com/wp-content/themes/whs/img/logo.svg' },
  { pattern: /storage|battery|bess/i, logo: 'https://www.ees-europe.com/wc/website/logo' },
  { pattern: /e-mobility|emobility|charging|elektromobil/i, logo: 'https://www.powertodrive.de/wc/website/logo' },
  { pattern: /energie|energy/i, logo: 'https://e-world-essen.com/wp-content/themes/heyst/Img/logo.svg' },
  { pattern: /netz|grid/i, logo: 'https://www.bdew.de/media/original_images/BDEW_Logo_pos_RGB.png' },
];

async function updateLogos() {
  console.log('Fetching events from Supabase...');

  // Fetch all events
  const { data: events, error } = await supabase
    .from('energy_events')
    .select('id, name, focus_area, website_url');

  if (error) {
    console.error('Error fetching events:', error);
    return;
  }

  console.log(`Found ${events.length} events`);

  let updated = 0;
  let skipped = 0;

  for (const event of events) {
    // Find matching logo
    let newLogo = null;

    for (const mapping of logoMappings) {
      if (mapping.pattern.test(event.name)) {
        newLogo = mapping.logo;
        break;
      }
    }

    // Skip if no logo found or logo is null
    if (!newLogo) {
      console.log(`⏭️  Skipping: ${event.name} (no logo mapping)`);
      skipped++;
      continue;
    }

    // Skip if already has the same logo
    if (event.focus_area === newLogo) {
      console.log(`✓  Already set: ${event.name}`);
      skipped++;
      continue;
    }

    // Update the logo
    const { error: updateError } = await supabase
      .from('energy_events')
      .update({ focus_area: newLogo })
      .eq('id', event.id);

    if (updateError) {
      console.error(`❌ Error updating ${event.name}:`, updateError);
    } else {
      console.log(`✅ Updated: ${event.name} -> ${newLogo.substring(0, 50)}...`);
      updated++;
    }
  }

  console.log('\n--- Summary ---');
  console.log(`Total events: ${events.length}`);
  console.log(`Updated: ${updated}`);
  console.log(`Skipped: ${skipped}`);
}

// Run the script
updateLogos().catch(console.error);
