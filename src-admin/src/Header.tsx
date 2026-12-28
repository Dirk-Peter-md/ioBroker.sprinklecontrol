import React from 'react';
import { Box, Typography } from '@mui/material';
import { I18n } from '@iobroker/gui-components';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import logo from './assets/sprinklecontrol.png';

export default class Header extends ConfigGeneric<ConfigGenericProps, ConfigGenericState> {
    static guiApiGeneration = 2;

    static getGuiApiGeneration(): number {
        return 2;
    }

    renderItem(): React.JSX.Element {
        return (
            <Box
                sx={{
                    width: '100%',
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText', // Sorgt für optimale Lesbarkeit (weiß/schwarz je nach Theme)
                    borderRadius: '4px',
                    padding: '10px 16px',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    boxShadow: 1,
                }}
            >
                <img
                    src={logo}
                    alt="SprinkleControl Logo"
                    style={{
                        height: '56px',
                        width: 'auto',
                        objectFit: 'contain',
                    }}
                />
                <Box>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 500,
                            lineHeight: 1.2,
                        }}
                    >
                        {I18n.t('Sprinkler control')}
                    </Typography>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            fontStyle: 'italic',
                            opacity: 0.9,
                            lineHeight: 1.3,
                        }}
                    >
                        {I18n.t('Controlling your Sprinkler …')}
                    </Typography>
                </Box>
            </Box>
        );
    }
}
